const Verse = () => {
  return (
    <>
      {/* Verse Bar */}
      <div
        className="
          fixed top-0 left-0 w-full h-[8.5dvh] 
          flex items-center justify-center
          bg-linear-to-br from-[#1e3a8a] to-[#2563eb]
          z-40
          md:static md:h-auto md:w-1/2
        "
      >
        <h1 className="text-3xl md:text-6xl font-extrabold tracking-wide text-white">
          Campus<span className="text-sky-300">Verse</span>
        </h1>
      </div>

      {/* Spacer for mobile so content doesn't hide behind */}
      <div className="h-[8.5dvh] md:hidden" />
    </>
  );
};

export default Verse;
