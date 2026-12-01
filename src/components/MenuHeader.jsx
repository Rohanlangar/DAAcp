import React from "react";
import { useDispatch } from "react-redux";
import { Grid, Typography, IconButton, Tooltip } from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faInfoCircle,
  faBriefcase,
  faChevronLeft
} from "@fortawesome/free-solid-svg-icons";
import { makeStyles } from "@material-ui/styles";
import { MenuSection } from "./MenuSection";

import * as actions from "../store/actions";

const useStyles = makeStyles(theme => ({
  root: {
    paddingTop: theme.spacing(3),
    paddingBottom: theme.spacing(3)
  },
  title: {
    fontSize: "1.2rem",
    fontWeight: "bold"
  }
}));

export const MenuHeader = ({ onCollapse }) => {
  const classes = useStyles();
  const dispatch = useDispatch();

  const onOpenSiteInfo = () => {
    dispatch(actions.toggleSiteInfoOpen());
  };

  return (
    <MenuSection>
      <Grid container justifyContent="space-between" alignItems="center">
        <Typography
          gutterBottom
          display="inline"
          variant="button"
          component="h1"
          classes={{ root: classes.title }}
        >
          <FontAwesomeIcon icon={faBriefcase} width="0" /> TSPVIS
        </Typography>
        <Typography gutterBottom display="inline" color="textSecondary">
          <Tooltip title="General site information">
            <IconButton onClick={onOpenSiteInfo} size="small" style={{ marginRight: 4 }}>
              <FontAwesomeIcon icon={faInfoCircle} size="xs" width="0" />
            </IconButton>
          </Tooltip>

          {onCollapse && (
            <Tooltip title="Collapse sidebar">
              <IconButton onClick={onCollapse} size="small" edge="end">
                <FontAwesomeIcon icon={faChevronLeft} size="xs" width="0" />
              </IconButton>
            </Tooltip>
          )}
        </Typography>
      </Grid>
      <Typography variant="subtitle2" color="textSecondary">
        Visualize algorithms for the traveling salesman problem. Use the
        controls below to plot points, choose an algorithm, and control
        execution.
        <br />
        (Hint: try a construction algorithm followed by an improvement
        algorithm)
      </Typography>
    </MenuSection>
  );
};
