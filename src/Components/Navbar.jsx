import {  useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();


  const navItems = [
    { name: "Announcements", to: "/Messages" },
    { name: "Opportunity Hub", to: "/Oppurtunity" },
    { name: "Chats", to: "/Chats" },
    { name: "Profile", to: "/Profile" },
  ];

  return (
    <>

      <nav className="sticky top-0  w-full lg:h-[7.5dvh] md:h-[8.5dvh] bg-linear-to-br from-[#1e3a8a] to-[#2563eb] border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex justify-between items-center h-16">
            <div className="wrapper  flex items-center justify-center h-full cursor-pointer  mt-2 lg:mt-0">
              <h1
                onClick={() => navigate("/Home")}
                className="text-4xl  font-extrabold tracking-wide text-white cursor-pointer"
              >
                Campus<span className="text-sky-300">Verse</span>
              </h1>
            </div>


            <div className="hidden md:flex space-x-8 justify-center items-center">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.to}
                  className={({ isActive }) => {
                    return ` nav-link font-medium transition ${isActive
                      ? "text-white underline"
                      : "text-gray-100 hover:text-white"}`;
                  }
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </div>


            <div className="md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-white"
              >
                {isOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {isOpen && (
        <div className="fixed top-[8.5dvh] left-0 w-full bg-gray-900 z-50 md:hidden">
          <div className="px-6 py-6 space-y-4">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `block text-lg font-medium ${isActive
                    ? "text-sky-400"
                    : "text-white hover:text-sky-400"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </div>
        </div>
      )}

    </>
  );
};

export default Navbar;
