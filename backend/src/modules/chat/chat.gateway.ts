import {
  ConflictException,
  HttpException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { LoginDto } from './dtos/login.dto';
import { SendMessageDto } from './dtos/send-message.dto';
import jwt from 'jsonwebtoken';
import { newChatDto } from './dtos/new-chat.dto';

interface UserDataInterface {
  name: string;
  isOnline: boolean;
  clientIds: string[];
  password: string;
}

interface RoomInterface {
  id: string;
  name: string;
  messages: MessageInterface[];
  type: 'pv' | 'group';
  users: UserDataInterface[];
}

interface MessageInterface {
  id: string;
  author: string;
  content: string;
  date: Date;
}

const JWT_SECRET_KEY = 'fwet34tgg23ggsa32t32907833fesf';
@WebSocketGateway({ namespace: 'event', cors: true })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  users = new Map<string, UserDataInterface>();
  connectedClients = new Map<string, string>();
  rooms = new Map<string, RoomInterface>();

  @WebSocketServer()
  server: Server;

  logger = new Logger();

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    this.logger.debug(['client handshake object', client.handshake]);
    this.connectedClients.set(client.id, client.id);
    const token = client.handshake.auth?.token;
    if (token) {
      const verifyUser = this.verifyToken(token, client);
      if (verifyUser?.name) {
        this.logger.verbose(
          `user is authorized by name: ${verifyUser.name} and client id: ${client.id}`,
        );
        const user = this.users.get(verifyUser.name);
        if (user) {
          this.users.set(verifyUser.name, { ...user, isOnline: true });
        }
      }
    }
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
    const users = Array.from(this.users.values());
    const foundUser = users.find((user) => user.clientIds.includes(client.id));

    if (foundUser) {
      const checkOnlineResult = foundUser?.clientIds.length <= 1 ? false : true;
      this.users.set(foundUser.name, {
        ...foundUser,
        isOnline: checkOnlineResult,
        clientIds: foundUser?.clientIds.filter((cid) => cid !== client.id),
      });
    }
  }

  async logConnectedClients() {
    const sockets = await this.server.fetchSockets();

    console.log('Connected sockets:');
    sockets.forEach((socket) => {
      console.log(socket.id);
    });
  }

  @SubscribeMessage('login')
  handleLogin(
    client: Socket,
    payload: LoginDto,
  ): { rooms: RoomInterface[]; auth: { token: string } } | HttpException {
    const foundUser = this.users.get(payload.name);

    if (!foundUser)
      return new NotFoundException('user with this name is not found!');
    if (foundUser.password !== payload.password)
      return new UnauthorizedException('password is not correct!');
    this.users.set(foundUser.name, {
      ...foundUser,
      clientIds: Array.from(
        new Set([...(foundUser?.clientIds || []), client.id]),
      ),
    });
    const token = this.generateToken(foundUser);
    return { rooms: this.getUserRooms(foundUser), auth: { token } };
  }

  @SubscribeMessage('sendMessage')
  handleSendMessage(client: Socket, payload: SendMessageDto) {
    const verifyUser = this.verifyToken(client.handshake.auth?.token, client);
    if (!verifyUser?.name)
      throw new NotFoundException('cannot find name of user');
    const { content, roomId } = payload;
    const foundRoom = this.rooms.get(roomId);

    if (!foundRoom)
      return new NotFoundException('room with this id is not exists!');
    const newMessage = this.createMessageData(verifyUser?.name, content);
    const updatedRoom: RoomInterface = {
      ...foundRoom,
      messages: [...foundRoom.messages, newMessage],
    };
    this.rooms.set(roomId, updatedRoom);
    client.to(roomId).emit('newMessage', { data: newMessage });
  }

  @SubscribeMessage('newChat')
  handleNewChat(client: Socket, payload: newChatDto) {
    const verifyUser = this.verifyToken(client.handshake.auth?.token, client);
    if (!verifyUser?.name)
      throw new NotFoundException('a problem in name of user');
    const { content, contactName } = payload;
    const user1 = this.users.get(verifyUser?.name);
    const user2 = this.users.get(contactName);
    if (!user2 || !user1)
      throw new NotFoundException('one of or two users is not exists!');
    const newMessage = this.createMessageData(verifyUser.name, content);
    const newRoom: RoomInterface = {
      id: crypto.randomUUID(),
      users: [user1, user2],
      messages: [newMessage],
      name: user1.name + '-' + user2.name,
      type: 'pv',
    };
    client.to(newRoom.id).emit('newChat', { data: { room: newRoom } });
  }

  @SubscribeMessage('register')
  handleRegister(
    client: Socket,
    payload: LoginDto,
  ): { rooms: RoomInterface[]; auth: { token: string } } | HttpException {
    const foundUser = this.users.has(payload.name);
    if (foundUser)
      return new ConflictException('user with this name already exist!');
    const userData = {
      name: payload.name,
      password: payload.password,
      clientIds: [client.id.toString()],
      isOnline: true,
    };
    this.users.set(payload.name, userData);
    const token = this.generateToken(userData);
    return { rooms: this.getUserRooms(userData), auth: { token } };
  }

  getUserRooms(targetUser: UserDataInterface) {
    const rooms: RoomInterface[] = Array.from(this.rooms.values());
    return rooms.filter((room) => {
      room.users.find((user) => user.name === targetUser.name);
    });
  }

  generateToken(user: UserDataInterface) {
    return jwt.sign(
      { name: user.name, password: user.password },
      JWT_SECRET_KEY,
      { expiresIn: '7d' },
    );
  }

  private verifyToken(token: string, socket: Socket) {
    if (!token) {
      this.logger.warn(
        `Connection rejected: No token provided for socket ${socket.id}`,
      );
      socket.disconnect(true);
      return new UnauthorizedException('wrong credentials');
    }

    try {
      const payload = jwt?.verify(token, {
        key: JWT_SECRET_KEY,
      }) as { name?: string; password?: string };

      if (payload.name)
        this.logger.log(
          `Socket ${socket.id} authenticated successfully as ${payload?.name}`,
        );
      return payload;
    } catch (error) {
      this.logger.warn(
        `Connection rejected: Invalid token for socket ${socket.id}. Error: ${error.message}`,
      );
      socket.disconnect(true);
      return null;
    }
  }

  createMessageData(author: string, content: string): MessageInterface {
    const newMessage: MessageInterface = {
      content,
      date: new Date(),
      author,
      id: crypto.randomUUID(),
    };
    return newMessage;
  }
}
