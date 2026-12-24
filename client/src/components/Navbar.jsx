import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../redux/authSlice";

const Navbar = () => {

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/auth");
  }


  return (
    <nav className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-8 py-4 text-white">
      <Link to="/" className="text-xl font-bold text-indigo-400">
        InterviewIQ
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <span className="text-sm text-slate-300">Hi, {user.name}</span>
            <Link
              to="/dashboard"
              className="text-sm font-medium text-slate-200 hover:text-indigo-400"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="cursor-pointer rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Logout
            </button>
          </>
        ) : ( 
          <Link
            to="/auth"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Login / Sign Up
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;