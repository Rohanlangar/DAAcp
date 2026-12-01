import React, { useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { navigate } from "gatsby";
import {
  Drawer,
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  Collapse,
  Divider,
  Chip,
  Tooltip,
  useMediaQuery,
  useTheme,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faSearch,
  faTimes,
  faChevronDown,
  faChevronRight,
  faChevronLeft,
  faMapMarkedAlt,
  faFlask,
  faTools,
  faBookOpen
} from "@fortawesome/free-solid-svg-icons";
import {
  SYLLABUS_UNITS,
  ALGORITHM_CATALOG,
  LAB_TOOLS
} from "../../../lab/registry/algorithmRegistry";
import {
  toggleLabUnit,
  setLabSidebarSearch,
  setLabSidebarOpen
} from "../../../store/labActions";
import {
  selectLabExpandedUnits,
  selectLabSidebarSearch,
  selectLabSidebarOpen
} from "../../../store/labSelectors";
import { ThemeToggle } from "../../ThemeToggle";

export const LAB_SIDEBAR_WIDTH = 308;

const useStyles = makeStyles(theme => ({
  drawerPaper: {
    width: LAB_SIDEBAR_WIDTH,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    backgroundColor: theme.palette.type === "dark" ? "#1c1f24" : "#fafafa",
    borderRight: `1px solid ${theme.palette.divider}`
  },
  header: {
    padding: "12px 14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  searchWrap: {
    padding: "10px 12px",
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  scrollArea: {
    flexGrow: 1,
    overflowY: "auto",
    overflowX: "hidden",
    paddingBottom: theme.spacing(2)
  },
  topNavItem: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    padding: "8px 14px",
    width: "100%",
    boxSizing: "border-box"
  },
  unitHeader: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "7px 14px",
    width: "100%",
    boxSizing: "border-box"
  },
  unitTitleRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    flex: "1 1 auto",
    minWidth: 0,
    gap: 8
  },
  nestedItem: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "5px 14px 5px 28px",
    width: "100%",
    boxSizing: "border-box"
  },
  activeItem: {
    backgroundColor:
      theme.palette.type === "dark"
        ? "rgba(255, 152, 0, 0.16) !important"
        : "rgba(255, 152, 0, 0.14) !important",
    borderLeft: `3px solid ${theme.palette.secondary.main}`
  },
  countChip: {
    height: 19,
    fontSize: "0.66rem",
    flexShrink: 0,
    marginLeft: 8
  },
  soonChip: {
    height: 18,
    fontSize: "0.62rem",
    marginLeft: 6,
    flexShrink: 0,
    opacity: 0.75
  }
}));

export const LabSidebar = ({ currentPath = "/lab" }) => {
  const classes = useStyles();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useDispatch();

  const expandedUnits = useSelector(selectLabExpandedUnits);
  const search = useSelector(selectLabSidebarSearch);
  const sidebarOpen = useSelector(selectLabSidebarOpen);

  const listRef = useRef(null);
  const normalizedSearch = search.trim().toLowerCase();

  const handleNavigate = route => {
    navigate(route);
    if (isMobile) {
      dispatch(setLabSidebarOpen(false));
    }
  };

  const handleListKeyDown = e => {
    if (!listRef.current) return;
    const focusables = Array.from(
      listRef.current.querySelectorAll('[role="button"][tabindex="0"]')
    );
    const idx = focusables.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && focusables.length > 0) {
      e.preventDefault();
      const next = focusables[(idx + 1) % focusables.length];
      if (next) next.focus();
    } else if (e.key === "ArrowUp" && focusables.length > 0) {
      e.preventDefault();
      const prev = focusables[(idx - 1 + focusables.length) % focusables.length];
      if (prev) prev.focus();
    }
  };

  const filteredByUnit = useMemo(() => {
    const map = {};
    SYLLABUS_UNITS.forEach(u => {
      map[u.id] = ALGORITHM_CATALOG.filter(item => {
        if (item.unit !== u.id) return false;
        if (!normalizedSearch) return true;
        return (
          item.name.toLowerCase().includes(normalizedSearch) ||
          item.strategy.toLowerCase().includes(normalizedSearch) ||
          u.title.toLowerCase().includes(normalizedSearch)
        );
      });
    });
    return map;
  }, [normalizedSearch]);

  const filteredTools = useMemo(() => {
    if (!normalizedSearch) return LAB_TOOLS;
    return LAB_TOOLS.filter(t => t.name.toLowerCase().includes(normalizedSearch));
  }, [normalizedSearch]);

  const isRouteActive = route => {
    if (!currentPath) return false;
    const cleanA = currentPath.replace(/\/+$/, "") || "/";
    const cleanB = route.replace(/\/+$/, "") || "/";
    return cleanA === cleanB;
  };

  const drawerContent = (
    <Box display="flex" flexDirection="column" height="100%">
      <div className={classes.header}>
        <Box display="flex" alignItems="center">
          <FontAwesomeIcon
            icon={faFlask}
            style={{ color: theme.palette.secondary.main, marginRight: 8 }}
            width="0"
          />
          <Typography variant="subtitle1" style={{ fontWeight: 700 }}>
            DAA Algorithm Lab
          </Typography>
        </Box>
        <Box display="flex" alignItems="center">
          <Tooltip title="Toggle dark/light theme">
            <span>
              <ThemeToggle />
            </span>
          </Tooltip>
          <Tooltip title="Collapse sidebar">
            <IconButton
              size="small"
              onClick={() => dispatch(setLabSidebarOpen(false))}
              aria-label="Collapse sidebar"
            >
              <FontAwesomeIcon icon={faChevronLeft} size="xs" width="0" />
            </IconButton>
          </Tooltip>
        </Box>
      </div>

      <div className={classes.searchWrap}>
        <TextField
          fullWidth
          size="small"
          variant="outlined"
          placeholder="Filter algorithms or units..."
          value={search}
          onChange={e => dispatch(setLabSidebarSearch(e.target.value))}
          inputProps={{ "aria-label": "Search algorithms" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FontAwesomeIcon icon={faSearch} size="xs" width="0" />
              </InputAdornment>
            ),
            endAdornment: search ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => dispatch(setLabSidebarSearch(""))}
                  aria-label="Clear search"
                >
                  <FontAwesomeIcon icon={faTimes} size="xs" width="0" />
                </IconButton>
              </InputAdornment>
            ) : null
          }}
        />
      </div>

      <div className={classes.scrollArea} ref={listRef} onKeyDown={handleListKeyDown}>
        <List dense disablePadding>
          <ListItem
            button
            selected={isRouteActive("/lab")}
            className={`${classes.topNavItem} ${isRouteActive("/lab") ? classes.activeItem : ""}`}
            onClick={() => handleNavigate("/lab")}
          >
            <Box display="flex" alignItems="center" style={{ gap: 10, width: "100%", minWidth: 0 }}>
              <FontAwesomeIcon icon={faHome} style={{ flexShrink: 0, width: 16 }} width="0" />
              <Typography variant="body2" noWrap style={{ fontWeight: 600 }}>
                Home / Dashboard
              </Typography>
            </Box>
          </ListItem>

          <ListItem
            button
            selected={isRouteActive("/")}
            className={`${classes.topNavItem} ${isRouteActive("/") ? classes.activeItem : ""}`}
            onClick={() => handleNavigate("/")}
          >
            <Box display="flex" alignItems="center" style={{ gap: 10, width: "100%", minWidth: 0 }}>
              <FontAwesomeIcon
                icon={faMapMarkedAlt}
                style={{ color: theme.palette.primary.main, flexShrink: 0, width: 16 }}
                width="0"
              />
              <Box minWidth={0} flexGrow={1}>
                <Typography variant="body2" noWrap style={{ fontWeight: 600 }}>
                  TSP Lab (Flagship)
                </Typography>
                <Typography variant="caption" color="textSecondary" noWrap display="block">
                  Map, 3-Way Race & Benchmark
                </Typography>
              </Box>
            </Box>
          </ListItem>
        </List>

        <Divider style={{ margin: "6px 0" }} />

        <List dense disablePadding>
          {SYLLABUS_UNITS.map(unit => {
            const items = filteredByUnit[unit.id] || [];
            if (normalizedSearch && items.length === 0) return null;
            const isOpen = normalizedSearch ? true : Boolean(expandedUnits[unit.id]);

            return (
              <div key={unit.id}>
                <ListItem
                  button
                  disableGutters
                  className={classes.unitHeader}
                  onClick={() => dispatch(toggleLabUnit(unit.id))}
                >
                  <div className={classes.unitTitleRow}>
                    <FontAwesomeIcon
                      icon={isOpen ? faChevronDown : faChevronRight}
                      size="xs"
                      style={{ flexShrink: 0, width: 12 }}
                      width="0"
                    />
                    <Typography
                      variant="caption"
                      noWrap
                      style={{ fontWeight: 700, letterSpacing: "0.02em" }}
                    >
                      {unit.title}
                    </Typography>
                  </div>
                  <Chip
                    size="small"
                    className={classes.countChip}
                    label={`${items.filter(i => i.implemented).length}/${items.length}`}
                  />
                </ListItem>

                <Collapse in={isOpen} timeout="auto" unmountOnExit>
                  <List dense disablePadding>
                    {items.map(item => {
                      const active = isRouteActive(item.route);
                      return (
                        <ListItem
                          key={item.id}
                          button
                          disableGutters
                          disabled={!item.implemented}
                          selected={active}
                          className={`${classes.nestedItem} ${active ? classes.activeItem : ""}`}
                          onClick={() => item.implemented && handleNavigate(item.route)}
                        >
                          <div className={classes.unitTitleRow}>
                            <FontAwesomeIcon
                              icon={faBookOpen}
                              size="xs"
                              style={{
                                flexShrink: 0,
                                width: 12,
                                opacity: item.implemented ? 0.9 : 0.35,
                                color: active ? theme.palette.secondary.main : "inherit"
                              }}
                              width="0"
                            />
                            <Typography
                              variant="body2"
                              noWrap
                              style={{
                                fontSize: "0.8rem",
                                fontWeight: active ? 700 : 400
                              }}
                            >
                              {item.name}
                            </Typography>
                          </div>
                          {!item.implemented && (
                            <Chip label="Soon" size="small" className={classes.soonChip} />
                          )}
                          {item.tspLinked && (
                            <Chip
                              label="TSP"
                              size="small"
                              color="primary"
                              variant="outlined"
                              style={{ height: 18, fontSize: "0.6rem", marginLeft: 6, flexShrink: 0 }}
                            />
                          )}
                        </ListItem>
                      );
                    })}
                  </List>
                </Collapse>
              </div>
            );
          })}
        </List>

        <Divider style={{ margin: "6px 0" }} />

        <Box px={2} py={0.5}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }}>
            TOOLS
          </Typography>
        </Box>
        <List dense disablePadding>
          {filteredTools.map(tool => {
            const active = isRouteActive(tool.route);
            return (
              <ListItem
                key={tool.id}
                button
                disableGutters
                disabled={!tool.implemented}
                selected={active}
                className={`${classes.topNavItem} ${active ? classes.activeItem : ""}`}
                onClick={() => tool.implemented && handleNavigate(tool.route)}
              >
                <div className={classes.unitTitleRow}>
                  <FontAwesomeIcon
                    icon={faTools}
                    size="xs"
                    style={{
                      flexShrink: 0,
                      width: 14,
                      color: active ? theme.palette.secondary.main : "inherit"
                    }}
                    width="0"
                  />
                  <Typography
                    variant="body2"
                    noWrap
                    style={{ fontSize: "0.8rem", fontWeight: active ? 700 : 400 }}
                  >
                    {tool.name}
                  </Typography>
                </div>
              </ListItem>
            );
          })}
        </List>
      </div>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={sidebarOpen}
        onClose={() => dispatch(setLabSidebarOpen(false))}
        classes={{ paper: classes.drawerPaper }}
        ModalProps={{ keepMounted: true }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={sidebarOpen}
      classes={{ paper: classes.drawerPaper }}
    >
      {drawerContent}
    </Drawer>
  );
};
