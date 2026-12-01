import React from "react";
import { SEO } from "../components";
import { LabShell } from "../components/lab/navigation/LabShell";
import { AlgorithmPage } from "../components/lab/layout/AlgorithmPage";
import { getPluginById } from "../lab/registry/algorithmRegistry";

const AlgorithmRouteTemplate = ({ pageContext }) => {
  const algorithmId = pageContext && pageContext.algorithmId;
  const plugin = getPluginById(algorithmId);
  const title = plugin && plugin.meta ? plugin.meta.name : "Algorithm Simulation";
  const route = plugin && plugin.meta ? plugin.meta.route : "/lab";

  return (
    <>
      <SEO subtitle={title} />
      <LabShell currentPath={route} title={title}>
        <AlgorithmPage plugin={plugin} />
      </LabShell>
    </>
  );
};

export default AlgorithmRouteTemplate;
