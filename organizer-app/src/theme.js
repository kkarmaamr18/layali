import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: { main: "#5B4FE9" }, // indigo-purple
    secondary: { main: "#FF7A59" }, // warm orange, for "Book now" buttons
  },
  shape: { borderRadius: 10 },
});

export default theme;
