export function IntelliaLogo({ height = 42 }) {
  return (
    <img
      src="./assets/intellia-360-logo.png"
      alt="Intellia 360"
      style={{
        height,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
    />
  );
}
