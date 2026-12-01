import React from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Box,
  IconButton,
  Fab,
  Tooltip,
  AppBar,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { LabSidebar, LAB_SIDEBAR_WIDTH } from "./LabSidebar";
import { selectLabSidebarOpen } from "../../../store/labSelectors";
import { setLabSidebarOpen } from "../../../store/labActions";

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: theme.palette.background.default
  },
  main: {
    flexGrow: 1,
    minWidth: 0,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen
    }),
    padding: theme.spacing(2.5),
    [theme.breakpoints.down("sm")]: {
      padding: theme.spacing(1.5),
      paddingTop: theme.spacing(8)
    }
  },
  mainShift: {
    marginLeft: LAB_SIDEBAR_WIDTH,
    transition: theme.transitions.create(["margin", "width"], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen
    })
  }
}));

export const LabShell = ({ currentPath, title = "DAA Algorithm Lab", children }) => {
  const classes = useStyles();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useDispatch();
  const sidebarOpen = useSelector(selectLabSidebarOpen);

  return (
    <div className={classes.root}>
      {isMobile && (
        <AppBar position="fixed" color="default" elevation={1}>
          <Toolbar variant="dense">
            <IconButton
              edge="start"
              onClick={() => dispatch(setLabSidebarOpen(true))}
              aria-label="Open navigation menu"
            >
              <FontAwesomeIcon icon={faBars} width="0" />
            </IconButton>
            <Typography variant="subtitle1" style={{ fontWeight: 700, marginLeft: 8 }}>
              {title}
            </Typography>
          </Toolbar>
        </AppBar>
      )}

      {!isMobile && !sidebarOpen && (
        <Tooltip title="Expand Lab Sidebar" placement="right">
          <Fab
            size="small"
            color="secondary"
            onClick={() => dispatch(setLabSidebarOpen(true))}
            aria-label="Expand Lab Sidebar"
            style={{
              position: "fixed",
              top: 14,
              left: 14,
              zIndex: 1200
            }}
          >
            <FontAwesomeIcon icon={faBars} width="0" />
          </Fab>
        </Tooltip>
      )}

      <LabSidebar currentPath={currentPath} />

      <main className={`${classes.main} ${!isMobile && sidebarOpen ? classes.mainShift : ""}`}>
        <Box maxWidth="1360px" mx="auto">
          {children}
        </Box>
      </main>
    </div>
  );
};
