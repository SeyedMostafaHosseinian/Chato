import { useState } from "react";
import { useForm } from "react-hook-form";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { AUTH_TOKEN_LOCAL_STORAGE_KEY } from "../constants/localstorage-keys";
import { useNavigate } from "react-router-dom";
import { useBoundStore } from "../store/store";
import type { AuthResponse } from "../types/auth-response";

export default function Auth() {
  const [type, setType] = useState<"Login" | "Register">("Login");
  const { setUser, user } = useBoundStore();
  const inputStyles =
    "border border-gray-300 rounded-md h-10 outline-none p-2 text-gray-600";
  const { register, handleSubmit, formState } = useForm({ mode: "onChange" });
  const [error, setError] = useState();
  const { sendMessage } = useSocketContext();
  const navigate = useNavigate();

  async function handleLogin(formData: FormData) {
    const response: AuthResponse = await sendMessage<FormData>(
      "login",
      formData
    );
    handleAuthResponse(response);
  }

  async function handleRegister(formData: FormData) {
    const response: AuthResponse = await sendMessage<FormData>(
      "register",
      formData
    );
    handleAuthResponse(response);
  }

  function handleAuthResponse(response: AuthResponse) {
    const token = response.data?.auth?.token;
    if (!token) {
      setError(response?.message);
      return;
    }
    setError(null);
    localStorage.setItem(AUTH_TOKEN_LOCAL_STORAGE_KEY, token);
    const { user, rooms } = response.data;
    setUser(user, rooms);
    navigate("/chat");
  }

  return (
    <div className="w-full h-screen flex items-start justify-between">
      <div className="w-1/2 h-full bg-purple-500 flex items-center justify-center">
        <h2 className="text-white text-9xl font-bold">Chato</h2>
        <span>{user.name}</span>
      </div>
      <div className="w-full flex h-full items-center justify-center">
        <form
          onSubmit={handleSubmit((data: FormData) => {
            setError(null);
            switch (type) {
              case "Login":
                return handleLogin(data);
              case "Register":
                return handleRegister(data);
              default:
                return handleLogin(data);
            }
          })}
          className="w-96 p-6 flex flex-col border border-gray-300 rounded-md gap-y-2 shadow-2xl"
        >
          {error && (
            <div className="w-full text-red-500 bg-red-200 rounded-md p-2">
              {error}
            </div>
          )}
          <h2 className="text-purple-500 text-xl font-medium border-b border-gray-300 pb-2">
            {type}
          </h2>
          <div className="w-full flex flex-col">
            <label htmlFor="name" className="text-gray-700">
              Username*
            </label>
            <input
              id="name"
              type="text"
              className={inputStyles}
              {...register("name", { required: true, minLength: 4 })}
            />
            <span className="text-red-600 min-h-2">
              {formState.errors.name && "Username is required"}
            </span>
          </div>
          <div className="w-full flex flex-col">
            <label htmlFor="password" className="text-gray-700">
              Password*
            </label>
            <input
              id="password"
              type="password"
              className={inputStyles}
              {...register("password", { required: true, minLength: 4 })}
            />
            <span className="text-red-600 min-h-2">
              {formState.errors.password && "Password is required"}
            </span>
          </div>
          <button
            type="submit"
            disabled={formState.isSubmitting || !formState.isValid}
            className="w-full bg-purple-600 text-white rounded-md text-lg py-2 cursor-pointer hover:bg-purple-800 transition-all active:bg-purple-500 disabled-button-styles"
          >
            {formState.isSubmitting ? "Submitting..." : "Submit"}
          </button>
          <div className="text-gray-800">
            {type === "Login" && (
              <div>
                No account?
                <button
                  className="text-purple-500 mx-2 cursor-pointer"
                  onClick={() => setType("Register")}
                >
                  Register
                </button>
              </div>
            )}

            {type === "Register" && (
              <div>
                Have account?
                <button
                  className="text-purple-500 mx-2 cursor-pointer"
                  onClick={() => setType("Login")}
                >
                  Login
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
