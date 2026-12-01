/**
 * Central Algorithm Registry for the DAA Algorithm Lab.
 * Read by: LabSidebar, Home Dashboard, Gatsby router (via catalogMeta.js),
 * AlgorithmPage, CompareDialog, BenchmarkEngine, and QuizMode.
 */

import linearSearchPlugin from "../algorithms/unit1-basics/linearSearch";
import binarySearchPlugin from "../algorithms/unit1-basics/binarySearch";
import insertionSortPlugin from "../algorithms/unit1-basics/insertionSort";
import selectionSortPlugin from "../algorithms/unit1-basics/selectionSort";
import bubbleSortPlugin from "../algorithms/unit1-basics/bubbleSort";
import bfsPlugin from "../algorithms/unit1-basics/bfs";
import dfsPlugin from "../algorithms/unit1-basics/dfs";
import topologicalSortPlugin from "../algorithms/unit1-basics/topologicalSort";
import asymptoticNotationPlugin from "../algorithms/unit1-basics/asymptoticNotation";
import caseRunnerPlugin from "../algorithms/unit1-basics/caseRunner";
import recursiveVsIterativePlugin from "../algorithms/unit1-basics/recursiveVsIterative";
import adversaryLowerBoundPlugin from "../algorithms/unit1-basics/adversaryLowerBound";
import loopInvariantPlugin from "../algorithms/unit1-basics/loopInvariant";

import mergeSortPlugin from "../algorithms/unit2-dc/mergeSort";
import quickSortPlugin from "../algorithms/unit2-dc/quickSort";
import randomizedQuickSortAnalysisPlugin from "../algorithms/unit2-dc/randomizedQuicksortAnalysis";
import countingInversionsPlugin from "../algorithms/unit2-dc/countingInversions";
import majorityElementPlugin from "../algorithms/unit2-dc/majorityElement";
import orderStatisticsPlugin from "../algorithms/unit2-dc/orderStatistics";
import closestPairPlugin from "../algorithms/unit2-dc/closestPair";
import euclidGcdPlugin from "../algorithms/unit2-dc/euclidGcd";
import karatsubaPlugin from "../algorithms/unit2-dc/karatsuba";
import fastModExpPlugin from "../algorithms/unit2-dc/fastModExp";
import recursiveEnumerationPlugin from "../algorithms/unit2-dc/recursiveEnumeration";
import josephusPlugin from "../algorithms/unit2-dc/josephus";
import towerOfHanoiPlugin from "../algorithms/unit2-dc/towerOfHanoi";

import fibonacciDpPlugin from "../algorithms/unit3-dp/fibonacciDp";
import binomialCoefficientsPlugin from "../algorithms/unit3-dp/binomialCoefficients";
import matrixChainPlugin from "../algorithms/unit3-dp/matrixChain";
import coinChangePlugin from "../algorithms/unit3-dp/coinChange";
import heldKarpDpPlugin from "../algorithms/unit3-dp/heldKarpDp";
import obstPlugin from "../algorithms/unit3-dp/obst";
import dagShortestPathPlugin from "../algorithms/unit3-dp/dagShortestPath";
import floydWarshallPlugin from "../algorithms/unit3-dp/floydWarshall";
import lisPlugin from "../algorithms/unit3-dp/lis";
import lcsPlugin from "../algorithms/unit3-dp/lcs";
import treeIndependentSetPlugin from "../algorithms/unit3-dp/treeIndependentSet";

import kruskalPlugin from "../algorithms/unit4-greedy-backtracking/kruskal";
import primPlugin from "../algorithms/unit4-greedy-backtracking/prim";
import dijkstraPlugin from "../algorithms/unit4-greedy-backtracking/dijkstra";
import fractionalKnapsackPlugin from "../algorithms/unit4-greedy-backtracking/fractionalKnapsack";
import activitySelectionPlugin from "../algorithms/unit4-greedy-backtracking/activitySelection";
import huffmanCodingPlugin from "../algorithms/unit4-greedy-backtracking/huffmanCoding";
import greedyVsDpPlugin from "../algorithms/unit4-greedy-backtracking/greedyVsDp";
import nQueensPlugin from "../algorithms/unit4-greedy-backtracking/nQueens";
import graphColoringPlugin from "../algorithms/unit4-greedy-backtracking/graphColoring";
import hamiltonianCyclePlugin from "../algorithms/unit4-greedy-backtracking/hamiltonianCycle";
import subsetSumPlugin from "../algorithms/unit4-greedy-backtracking/subsetSum";
import sudokuSolverPlugin from "../algorithms/unit4-greedy-backtracking/sudokuSolver";

import fordFulkersonPlugin from "../algorithms/unit5-flow/fordFulkerson";
import maxFlowMinCutPlugin from "../algorithms/unit5-flow/maxFlowMinCut";
import bipartiteMatchingPlugin from "../algorithms/unit5-flow/bipartiteMatching";

import satCheckerPlugin from "../algorithms/unit6-np/satChecker";
import threeCnfSatPlugin from "../algorithms/unit6-np/threeCnfSat";
import circuitSatPlugin from "../algorithms/unit6-np/circuitSat";
import polyVerifierPlugin from "../algorithms/unit6-np/polyVerifier";
import cliqueSolverPlugin from "../algorithms/unit6-np/cliqueSolver";
import vertexCoverPlugin from "../algorithms/unit6-np/vertexCover";
import reductionVisualizerPlugin from "../algorithms/unit6-np/reductionVisualizer";
import pNpDiagramPlugin from "../algorithms/unit6-np/pNpDiagram";
import cookLevinPlugin from "../algorithms/unit6-np/cookLevin";
import haltingProblemPlugin from "../algorithms/unit6-np/haltingProblem";
import ilpModelingPlugin from "../algorithms/unit6-np/ilpModeling";

import catalogMeta from "./catalogMeta";

const { SYLLABUS_UNITS, LAB_TOOLS, CATALOG_META } = catalogMeta;

const PLUGIN_MAP = {
  // Unit I
  "linear-search": linearSearchPlugin,
  "binary-search": binarySearchPlugin,
  "insertion-sort": insertionSortPlugin,
  "selection-sort": selectionSortPlugin,
  "bubble-sort": bubbleSortPlugin,
  bfs: bfsPlugin,
  dfs: dfsPlugin,
  "topological-sort": topologicalSortPlugin,
  "asymptotic-notation": asymptoticNotationPlugin,
  "case-runner": caseRunnerPlugin,
  "recursive-vs-iterative": recursiveVsIterativePlugin,
  "adversary-lower-bound": adversaryLowerBoundPlugin,
  "loop-invariant": loopInvariantPlugin,

  // Unit II
  "merge-sort": mergeSortPlugin,
  "quick-sort": quickSortPlugin,
  "randomized-quicksort-analysis": randomizedQuickSortAnalysisPlugin,
  "counting-inversions": countingInversionsPlugin,
  "majority-element": majorityElementPlugin,
  "order-statistics": orderStatisticsPlugin,
  "closest-pair": closestPairPlugin,
  "euclid-gcd": euclidGcdPlugin,
  karatsuba: karatsubaPlugin,
  "fast-mod-exp": fastModExpPlugin,
  "recursive-enumeration": recursiveEnumerationPlugin,
  josephus: josephusPlugin,
  "tower-of-hanoi": towerOfHanoiPlugin,

  // Unit III
  "fibonacci-dp": fibonacciDpPlugin,
  "binomial-coefficients": binomialCoefficientsPlugin,
  "matrix-chain": matrixChainPlugin,
  "coin-change": coinChangePlugin,
  "held-karp-dp": heldKarpDpPlugin,
  obst: obstPlugin,
  "dag-shortest-path": dagShortestPathPlugin,
  "floyd-warshall": floydWarshallPlugin,
  lis: lisPlugin,
  lcs: lcsPlugin,
  "tree-independent-set": treeIndependentSetPlugin,

  // Unit IV
  kruskal: kruskalPlugin,
  prim: primPlugin,
  dijkstra: dijkstraPlugin,
  "fractional-knapsack": fractionalKnapsackPlugin,
  "activity-selection": activitySelectionPlugin,
  "huffman-coding": huffmanCodingPlugin,
  "greedy-vs-dp": greedyVsDpPlugin,
  "n-queens": nQueensPlugin,
  "graph-coloring": graphColoringPlugin,
  "hamiltonian-cycle": hamiltonianCyclePlugin,
  "subset-sum": subsetSumPlugin,
  "sudoku-solver": sudokuSolverPlugin,

  // Unit V
  "ford-fulkerson": fordFulkersonPlugin,
  "max-flow-min-cut": maxFlowMinCutPlugin,
  "bipartite-matching": bipartiteMatchingPlugin,

  // Unit VI
  "sat-checker": satCheckerPlugin,
  "three-cnf-sat": threeCnfSatPlugin,
  "circuit-sat": circuitSatPlugin,
  "poly-verifier": polyVerifierPlugin,
  "clique-solver": cliqueSolverPlugin,
  "vertex-cover": vertexCoverPlugin,
  "reduction-visualizer": reductionVisualizerPlugin,
  "p-np-diagram": pNpDiagramPlugin,
  "cook-levin": cookLevinPlugin,
  "halting-problem": haltingProblemPlugin,
  "ilp-modeling": ilpModelingPlugin
};

export { SYLLABUS_UNITS, LAB_TOOLS };

export const ALGORITHM_CATALOG = CATALOG_META.map(entry => ({
  ...entry,
  plugin: PLUGIN_MAP[entry.id] || null,
  implemented: Boolean(PLUGIN_MAP[entry.id])
}));

export const getImplementedPlugins = () => Object.values(PLUGIN_MAP);

export const getPluginById = id => PLUGIN_MAP[id] || null;

export const getCatalogEntryById = id =>
  ALGORITHM_CATALOG.find(item => item.id === id) || null;

export const getCatalogEntryByRoute = route =>
  ALGORITHM_CATALOG.find(item => item.route === route) || null;

export const getUnitCatalogEntries = unitId =>
  ALGORITHM_CATALOG.filter(item => item.unit === unitId);

export const getSameProblemPlugins = problemType => {
  if (!problemType) return [];
  return getImplementedPlugins().filter(
    p => p.meta && p.meta.problemType === problemType
  );
};
