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
import { WsResponseDto } from './dtos/ws-response.dto';
import { AddSeenDto } from './dtos/add-seen.dto';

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
  idFromClient: string;
  author: string;
  content: string;
  date: Date;
  isSent: boolean;
  views: string[];
}

const JWT_SECRET_KEY = 'fwet34tgg23ggsa32t32907833fesf';
@WebSocketGateway({ namespace: 'event', cors: true })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  users = new Map<string, UserDataInterface>();
  connectedClients = new Map<string, string>();
  rooms = new Map<string, RoomInterface>();

  constructor() {
    this.users.set('mostafa', {
      name: 'mostafa',
      password: '1234',
      clientIds: [],
      isOnline: false,
    });

    this.users.set('mohammad', {
      name: 'mohammad',
      password: '1234',
      clientIds: [],
      isOnline: false,
    });

    this.users.set('ali', {
      name: 'ali',
      password: '1234',
      clientIds: [],
      isOnline: false,
    });

    this.rooms.set('32cc3070-70da-4c32-81be-62f4ed20f9fb', {
      id: '32cc3070-70da-4c32-81be-62f4ed20f9fb',
      messages: [
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'mostafa',
          content: 'سلام حالت چطوره',
          date: new Date('2026-05-17T08:03:13.928Z'),
          isSent: true,
          views: ['mohammad'],
        },
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'mohammad',
          content: 'سللاااام هم رفیق من کجایی؟',
          date: new Date(),
          isSent: true,
          views: ['mostafa'],
        },
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'mohammad',
          content: 'مردم از بی هم صدایی',
          date: new Date(),
          isSent: true,
          views: ['mostafa'],
        },
      ],
      name: 'test-room',
      type: 'pv',
      users: [
        { name: 'mostafa', password: '1234', clientIds: [], isOnline: false },
        {
          name: 'mohammad',
          password: '1234',
          clientIds: [],
          isOnline: false,
        },
      ],
    });
    this.rooms.set('32cc3570-70da-4c32-81be-62f4ed20f9fb', {
      id: '32cc3570-70da-4c32-81be-62f4ed20f9fb',
      messages: [
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'mostafa',
          content: 'سلام حالت چطوره',
          date: new Date('2026-05-17T08:03:13.928Z'),
          isSent: true,
          views: ['ali'],
        },
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'ali',
          content: 'سللاااام هم رفیق من کجایی؟',
          date: new Date(),
          isSent: true,
          views: ['mostafa'],
        },
        {
          id: crypto.randomUUID(),
          idFromClient: crypto.randomUUID(),
          author: 'ali',
          content: 'مردم از بی هم صدایی',
          date: new Date(),
          isSent: true,
          views: ['mostafa'],
        },
      ],
      name: 'test-room-2',
      type: 'pv',
      users: [
        { name: 'mostafa', password: '1234', clientIds: [], isOnline: false },
        {
          name: 'ali',
          password: '1234',
          clientIds: [],
          isOnline: false,
        },
      ],
    });
  }

  @WebSocketServer()
  server: Server;

  logger = new Logger();

  async handleConnection(client: Socket) {
    this.logger.verbose(`Client connected with this id: ${client.id}`);
    await client.join(client.id);
    this.connectedClients.set(client.id, client.id);
  }

  async handleDisconnect(client: Socket) {
    this.logger.verbose(`Client disconnected with this id: ${client.id}`);
    this.connectedClients.delete(client.id);
    const users = Array.from(this.users.values());
    const foundUser = users.find((user) => user.clientIds.includes(client.id));

    if (foundUser) {
      const wasOnline = foundUser.isOnline;
      const clientIds = foundUser?.clientIds.filter((cid) => cid !== client.id);
      const isOnline = clientIds.length > 0;
      this.users.set(foundUser.name, {
        ...foundUser,
        isOnline,
        clientIds,
      });
      if (wasOnline && !isOnline) {
        this.emitUserStatusToContacts(foundUser.name, 'offline');
      }
    }
    await client.leave(client.id);
  }

  async logConnectedClients() {
    const sockets = await this.server.fetchSockets();

    console.log('Connected sockets:');
    sockets.forEach((socket) => {
      console.log(socket.id);
    });
  }

  @SubscribeMessage('check_auth')
  handleReady(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token)
      client.emit('authentication_state', { success: false, data: null });

    const verifyUser = this.verifyToken(token, client);
    const user = verifyUser?.name ? this.users.get(verifyUser.name) : null;
    if (verifyUser?.name && user) {
      this.logger.verbose(
        `user is authorized by name: ${verifyUser.name} and client id: ${client.id}`,
      );
      const wasOnline = user.isOnline;
      this.users.set(verifyUser.name, {
        ...user,
        isOnline: true,
        clientIds: Array.from(new Set([...user.clientIds, client.id])),
      });
      const updatedUser = this.users.get(verifyUser.name) as UserDataInterface;
      const userRooms = this.getUserRooms(updatedUser);
      client.emit('authentication_state', {
        success: true,
        data: {
          rooms: userRooms,
          user: updatedUser,
        },
      });
      if (!wasOnline) {
        this.emitUserStatusToContacts(verifyUser.name, 'online');
      }
    } else {
      this.logger.verbose(`Client with id: [${client.id}] is Unauthorized!`);
      client.emit('authentication_state', { success: false, data: null });
    }
  }

  @SubscribeMessage('login')
  handleLogin(
    client: Socket,
    payload: LoginDto,
  ):
    | WsResponseDto<{
        rooms: RoomInterface[];
        user: UserDataInterface;
        auth: { token: string };
      }>
    | HttpException {
    const foundUser = this.users.get(payload.name);

    if (!foundUser)
      return new NotFoundException('user with this name is not found!');
    if (foundUser.password !== payload.password)
      return new UnauthorizedException('password is not correct!');
    const wasOnline = foundUser.isOnline;
    this.users.set(foundUser.name, {
      ...foundUser,
      isOnline: true,
      clientIds: Array.from(
        new Set([...(foundUser?.clientIds || []), client.id]),
      ),
    });
    const updatedUser = this.users.get(foundUser.name) as UserDataInterface;
    const token = this.generateToken(foundUser);
    if (!wasOnline) {
      this.emitUserStatusToContacts(foundUser.name, 'online');
    }
    return {
      success: true,
      status: 201,
      message: 'Welcome!',
      data: {
        rooms: this.getUserRooms(updatedUser),
        auth: { token },
        user: updatedUser,
      },
    };
  }

  @SubscribeMessage('register')
  handleRegister(
    client: Socket,
    payload: LoginDto,
  ):
    | WsResponseDto<{
        rooms: RoomInterface[];
        user: UserDataInterface;
        auth: { token: string };
      }>
    | HttpException {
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
    this.emitUserStatusToContacts(userData.name, 'online');
    return {
      success: true,
      status: 201,
      message: 'Welcome!',
      data: {
        rooms: this.getUserRooms(userData),
        user: userData,
        auth: { token },
      },
    };
  }

  @SubscribeMessage('sendMessage')
  handleSendMessage(client: Socket, payload: SendMessageDto) {
    const verifyUser = this.verifyToken(client.handshake.auth?.token, client);
    if (!verifyUser?.name)
      throw new NotFoundException('cannot find name of user');
    const { content, roomId, idFromClient } = payload;
    const foundRoom = this.rooms.get(roomId);

    if (!foundRoom)
      return new NotFoundException('room with this id is not exists!');
    const newMessage = this.createMessageData(
      verifyUser?.name,
      content,
      idFromClient,
    );
    const updatedRoom: RoomInterface = {
      ...foundRoom,
      messages: [...foundRoom.messages, newMessage],
    };
    this.rooms.set(roomId, updatedRoom);
    foundRoom.users.map((user) => {
      const fullDataUser = this.users.get(user.name);
      if (
        !!fullDataUser &&
        fullDataUser.isOnline &&
        fullDataUser.clientIds.length
      ) {
        fullDataUser.clientIds.map((cid) => {
          this.server.to(cid).emit('update_messages', {
            data: [
              { room: foundRoom, messages: [newMessage], isNewRoom: false },
            ],
          });
        });
      }
    });

    return {
      status: 201,
      success: true,
      data: newMessage,
    };
  }

  @SubscribeMessage('newChat')
  handleNewChat(client: Socket, payload: newChatDto) {
    const verifyUser = this.verifyToken(client.handshake.auth?.token, client);
    if (!verifyUser?.name)
      throw new NotFoundException('a problem in name of user');
    const { content, contactName, idFromClient } = payload;
    const user1 = this.users.get(verifyUser?.name);
    const user2 = this.users.get(contactName);
    if (!user2 || !user1)
      throw new NotFoundException('one of or two users is not exists!');
    const newMessage = this.createMessageData(
      verifyUser.name,
      content,
      idFromClient,
    );
    const newRoom: RoomInterface = {
      id: crypto.randomUUID(),
      users: [user1, user2],
      messages: [newMessage],
      name: user1.name + '-' + user2.name,
      type: 'pv',
    };

    newRoom.users.map((user) => {
      const fullDataUser = this.users.get(user.name);
      if (
        !!fullDataUser &&
        fullDataUser.isOnline &&
        fullDataUser.clientIds.length
      ) {
        fullDataUser.clientIds.map((cid) => {
          this.server.to(cid).emit('update_messages', {
            data: [{ room: newRoom, messages: [newMessage], isNewRoom: true }],
          });
        });
      }
    });
  }

  @SubscribeMessage('add_seen')
  handleAddSeen(client: Socket, payload: AddSeenDto) {
    const user = this.verifyToken(client?.handshake?.auth?.token, client);
    if (user?.name)
      return this.addSeenToMessage(
        payload?.roomId,
        payload?.messageId,
        user?.name,
      );
  }

  getUserRooms(targetUser: UserDataInterface) {
    const rooms: RoomInterface[] = Array.from(this.rooms.values());
    return rooms
      .filter(
        (room) => !!room.users.find((user) => user.name === targetUser.name),
      )
      .map((room) => ({
        ...room,
        users: room.users.map((user) => this.users.get(user.name) || user),
      }));
  }

  private emitUserStatusToContacts(
    username: string,
    status: 'online' | 'offline',
  ) {
    const userRooms = this.getUserRooms({ name: username } as UserDataInterface);
    const contactNames = new Set<string>();

    userRooms.forEach((room) => {
      room.users.forEach((user) => {
        if (user.name !== username) contactNames.add(user.name);
      });
    });

    contactNames.forEach((contactName) => {
      const contact = this.users.get(contactName);
      if (!contact?.isOnline || !contact.clientIds.length) return;

      contact.clientIds.forEach((cid) => {
        this.server.to(cid).emit('user_status', {
          data: { username, status, isOnline: status === 'online' },
        });
      });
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
      this.logger.warn(`No token provided for socket ${socket.id}`);
      return new UnauthorizedException('wrong credentials');
    }

    try {
      const payload = jwt?.verify(token, JWT_SECRET_KEY) as {
        name?: string;
        password?: string;
      };

      if (payload.name)
        // this.logger.verbose(
        //   `Socket ${socket.id} authenticated successfully as ${payload?.name} but may user is not exits!`,
        // );
        return payload;
    } catch (error) {
      this.logger.warn(
        `Invalid token for socket ${socket.id}. Error: ${error.message}`,
      );
      return null;
    }
  }

  createMessageData(
    author: string,
    content: string,
    idFromClient: string,
  ): MessageInterface {
    const newMessage: MessageInterface = {
      content,
      date: new Date(),
      author,
      id: crypto.randomUUID(),
      idFromClient,
      isSent: true,
      views: [],
    };
    return newMessage;
  }

  foundUserByClientId(cid: string) {
    const usersArray: [string, UserDataInterface][] = Array.from(this.users);
    const foundUser = usersArray.find((userDataArray) => {
      userDataArray[1].clientIds.includes(cid);
    });
    return foundUser;
  }

  addSeenToMessage(roomId: string, messageId: string, username: string) {
    const foundRoom = this.rooms.get(roomId) as RoomInterface;
    if (!foundRoom)
      throw new NotFoundException('Room with this id is not found!');

    const foundMessage = foundRoom?.messages.find((m) => m.id === messageId);

    if (!foundRoom)
      throw new NotFoundException('Message with this id is not found!');
    if (foundMessage?.views.includes(username))
      throw new ConflictException(
        'User with this username has been seen this message',
      );
    foundMessage?.views.push(username);
    // send seen message for author
    const foundAuthor = this.users.get(foundMessage?.author as string);
    if (foundAuthor?.isOnline && !!foundAuthor.clientIds.length) {
      foundAuthor.clientIds.forEach((cid) => {
        this.server
          .to(cid)
          .emit('message_read', { roomId, message: foundMessage });
      });
      return { success: true };
    }
  }
}
