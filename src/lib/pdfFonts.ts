import { Font } from "@react-pdf/renderer";

// Vendored TTFs served from /public — no network dependency at render time.
Font.register({
  family: "Inter",
  fonts: [
    { src: "/fonts/inter/Inter-Regular.ttf", fontWeight: "normal" },
    { src: "/fonts/inter/Inter-Bold.ttf", fontWeight: "bold" },
  ],
});
