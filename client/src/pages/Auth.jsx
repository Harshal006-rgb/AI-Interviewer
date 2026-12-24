import { auth, googleProvider } from '../config/firebase';
import { signInWithPopup } from "firebase/auth";
import { FcGoogle } from "react-icons/fc";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { login } from "../redux/authSlice";

const Auth = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();



  const handleSubmit = async (e)=>{
    e.preventDefault();

    if(!isLogin && password !== confirmPassword){
      setError("passwords do not match");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin ? { email , password } : { name , email , password };

      const res = await api.post(endpoint,payload);
      dispatch(login(res.data));
      navigate("/");
      
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong");
    }finally{
      setLoading(false);
    }

  }

  const handleGoogleAuth = async() =>{
    setError("");
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const { displayName , email } = result.user;

      const res = await api.post("/auth/google" , { name : displayName , email});
      dispatch(login(res.data));
      navigate("/");
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }

  }



  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10 text-gray-900">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-7 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            InterviewIQ
          </p>
          <h1 className="mt-1 text-xl font-semibold text-gray-900">
            {isLogin ? "Login to your account" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isLogin
              ? "Enter your details below to continue."
              : "Get started with AI mock interviews."}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {!isLogin && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Full name
              </label>
              <input
                type="text"
                placeholder="Harshal"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder:opacity-50 outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder:opacity-50 outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder:opacity-50 outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Confirm password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 placeholder:opacity-50 outline-none focus:ring-2 focus:ring-gray-900"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full rounded-lg bg-gray-900 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">or</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleAuth}
          disabled={loading}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <FcGoogle className="text-lg" />
          <span>Continue with Google</span>
        </button>

        <p className="mt-5 text-center text-sm text-gray-500">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="cursor-pointer font-medium text-gray-900 hover:underline"
          >
            {isLogin ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </main>
  );
};

export default Auth;
