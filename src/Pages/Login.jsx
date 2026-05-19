import Login from "../Components/Login";
import Verse from "../Components/Verse";
const LoginPage = () => {
  return (
    <>
      <div className="min-h-screen w-full flex bg-[#f5f7fb]">
      <Verse></Verse>
        <Login></Login>
      </div>
    </>
  );
};

export default LoginPage;