import "./Header.css";

export function Header({ spotName }: { spotName: string }) {
  const hour = new Date().getHours();
  const greeting =
    hour >= 6 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : "Good evening";

  return (
    <header className="header">
      <p className="header__greeting">{greeting}, Marta 👋</p>
      <p>
        Let’s take a look at tomorrow’s forecast for{" "}
        <span className="header__spot">{spotName}</span>
      </p>
    </header>
  );
}
