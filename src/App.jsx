import { Routes, Route } from "react-router-dom";

import LoginPage from "./Pages/Login";
import SignUp from "./Pages/Signup";
import Home from "./Pages/Home";
import Profile from "./Pages/Profile";
import Messages from "./Pages/Messages";
import Oppurtunity from "./Pages/Oppurtunity";
import Chats from "./Pages/Chats";
import CreateOpr from "./Pages/CreateOpr";
import EditOpportunity from "./Pages/EditOpr";
import ProtectedRoute from "./ProtectedRoute";

const App = () => {
  return (
    <Routes>
   
      <Route path="/" element={<LoginPage />} />
      <Route path="/signup" element={<SignUp />} />

   
      <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/oppurtunity" element={<Oppurtunity />} />
        <Route path="/createopr" element={<CreateOpr />} />
        <Route path="/edit-opportunity/:id" element={<EditOpportunity />} />
        <Route path="/chats" element={<Chats />} />
      </Route>
    </Routes>
  );
};

export default App;
