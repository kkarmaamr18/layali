import { createTheme } from "@mui/material/styles";

const serif = '"Bodoni Moda", Georgia, serif';
const sans = '"Jost", "Segoe UI", sans-serif';

const theme = createTheme({
  palette: {
    primary: { main: "#A82447" },
    secondary: { main: "#F0A93B", contrastText: "#0F1F28" },
    text: { primary: "#0F1F28", secondary: "#4E5F68" },
    background: { default: "#F6F2EA", paper: "#FFFFFF" },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: sans,
    fontSize: 15,
    h1: { fontFamily: serif, fontWeight: 500 },
    h2: { fontFamily: serif, fontWeight: 500 },
    h3: { fontFamily: serif, fontWeight: 500 },
    h4: { fontFamily: serif },
    h5: { fontFamily: serif },
    h6: { fontFamily: serif, fontSize: 23, lineHeight: 1.3 },
    button: { textTransform: "none", fontSize: 16, fontWeight: 500 },
  },
  components: {
    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { backgroundColor: "#0F1F28" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { whiteSpace: "nowrap", flexShrink: 0 } },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { backgroundColor: "#FFFFFF" } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: "1px solid #E2DACB",
          transition: "transform 0.2s, box-shadow 0.2s",
          "&:hover": { transform: "translateY(-6px)", boxShadow: "0 18px 32px rgba(15, 31, 40, 0.18)" },
        },
      },
    },
    MuiCardMedia: {
      styleOverrides: { root: { height: 190 } },
    },
    MuiTable: {
      styleOverrides: { root: { "@media (max-width: 700px)": { display: "block", overflowX: "auto" } } },
    },
    MuiPaper: {
      styleOverrides: { outlined: { borderColor: "#E2DACB" } },
    },
  },
});

export default theme;
