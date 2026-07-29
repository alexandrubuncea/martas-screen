import "./Header.css";

export function Header({ spotName }: { spotName: string }) {
  return (
    <header className="header">
      {/* Hardcoded: she checks around seven, per the brief. A real product
          would pick the greeting from the current time. */}
      <p className="header__greeting">Good evening, Marta 👋</p>
      <p>
        Let’s take a look at tomorrow’s forecast for{" "}
        <span className="header__spot">{spotName}</span>
      </p>
    </header>
  );
}
