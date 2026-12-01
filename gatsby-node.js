const path = require("path");
const { CATALOG_META } = require("./src/lab/registry/catalogMeta");

exports.onCreateWebpackConfig = ({
  actions: { replaceWebpackConfig },
  getConfig
}) => {
  const config = getConfig();

  config.module.rules.push({
    test: /\.worker\.js$/,
    use: {
      loader: "worker-loader",
      options: {
        inline: true
      }
    }
  });

  config.output.globalObject = "this";

  replaceWebpackConfig(config);
};

exports.createPages = ({ actions: { createPage } }) => {
  const template = path.resolve("./src/templates/AlgorithmRouteTemplate.jsx");

  CATALOG_META.filter(entry => entry.implemented).forEach(entry => {
    createPage({
      path: entry.route,
      component: template,
      context: {
        algorithmId: entry.id
      }
    });
  });
};
