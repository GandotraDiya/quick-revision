import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mcmatQuestions } from "./mcmat";

const WORK = { heading: "Working", panel: "Working" };

export const mcmatTopics: Topic[] = [
  {
    id: "mcmat",
    title: "Matrix Applications",
    summary: "Reflection and shear of a shape, then adjacency matrices of an undirected cycle and a directed graph.",
    counts: { total: 8, foundational: 4, applied: 4, important: 4 },
    concepts: [
      {
        id: "mc-reflect",
        title: "Two reflections as a 180 degree rotation",
        summary: "Reflect in the x-axis, then in the y-axis. The product negates both coordinates.",
        demo: "mc-reflect",
        definition: {
          term: "Composition of the two reflections",
          text: "Doing R_x first and then R_y is R_y × R_x = [−1, 0 ; 0, −1]. This negates both coordinates, which is a 180 degree rotation about the origin. (3, −5) goes to (−3, 5).",
        },
        memory: [
          "R_x = [1, 0 ; 0, −1]. R_y = [−1, 0 ; 0, 1].",
          "R_y × R_x = [−1, 0 ; 0, −1].",
          "Both coordinates change sign: a 180 degree rotation about the origin.",
          "(3, −5) maps to (−3, 5).",
        ],
        syntax: "R_y × R_x = [−1  0 ; 0  −1]\n(3, −5) → (−3, 5)",
        syntaxLabel: WORK,
        questionIds: ["mcmat-f1", "mcmat-a1"],
        searchTerms: ["reflection", "rotation", "180", "(3, −5)", "(−3, 5)"],
      },
      {
        id: "mc-shear",
        title: "Shear of a unit square",
        summary: "The shear (x, y) → (x + 2y, y) slants the square into a parallelogram and keeps the area.",
        demo: "mc-shear",
        definition: {
          term: "Shear with k = 2",
          text: "The matrix [1, 2 ; 0, 1] sends (x, y) to (x + 2y, y). The unit square becomes the parallelogram with corners (0, 0), (1, 0), (3, 1) and (2, 1). The determinant is 1, so the area is unchanged.",
        },
        memory: [
          "(0, 0) → (0, 0) and (1, 0) → (1, 0): the bottom edge stays fixed.",
          "(1, 1) → (3, 1) and (0, 1) → (2, 1): the top edge slides right.",
          "Opposite sides stay parallel and the same length. Right angles are lost.",
          "det = 1(1) − 2(0) = 1, so the area is unchanged.",
        ],
        syntax: "(x, y) → (x + 2y, y)\n(0,0), (1,0), (1,1), (0,1)\n→ (0,0), (1,0), (3,1), (2,1)",
        syntaxLabel: WORK,
        questionIds: ["mcmat-f2", "mcmat-a2"],
        searchTerms: ["shear", "parallelogram", "determinant", "unit square"],
      },
      {
        id: "mc-undirected",
        title: "Adjacency matrix of an undirected graph",
        summary: "The cycle P–Q–R–S–P has a symmetric 0-1 matrix, and every degree is the row sum 2.",
        demo: "mc-undirected",
        definition: {
          term: "Degree from the adjacency matrix",
          text: "The degree of a vertex is its row sum (equivalently its column sum). Here degree(P) = degree(Q) = degree(R) = degree(S) = 2. The matrix is symmetric, as expected for an undirected graph.",
        },
        memory: [
          "Edges: P-Q, Q-R, R-S, S-P.",
          "Row P is 0 1 0 1. Row Q is 1 0 1 0. Row R is 0 1 0 1. Row S is 1 0 1 0.",
          "Each row sum is 2, so each degree is 2.",
          "The matrix is symmetric.",
        ],
        syntax: "P Q R S\nP 0 1 0 1\nQ 1 0 1 0\nR 0 1 0 1\nS 1 0 1 0",
        syntaxLabel: WORK,
        questionIds: ["mcmat-f3", "mcmat-a3"],
        searchTerms: ["adjacency", "undirected", "degree", "symmetric", "row sum"],
      },
      {
        id: "mc-directed",
        title: "Adjacency matrix of a directed graph",
        summary: "Rows are from, columns are to. The matrix is not symmetric because 1→2 has no reverse edge.",
        demo: "mc-directed",
        definition: {
          term: "Directed adjacency",
          text: "Rows are 'from' and columns are 'to'. A[1][2] = 1 because of the edge 1→2, but A[2][1] = 0 because there is no edge 2→1. Directed edges have a direction, so A_ij need not equal A_ji.",
        },
        memory: [
          "Edges: 1→2, 1→3, 3→4, 4→2, 4→1.",
          "Row 1 is 0 1 1 0. Row 2 is 0 0 0 0. Row 3 is 0 0 0 1. Row 4 is 1 1 0 0.",
          "Not symmetric: A[1][2] = 1 but A[2][1] = 0.",
          "A_ij need not equal A_ji.",
        ],
        syntax: "1 2 3 4\n1 0 1 1 0\n2 0 0 0 0\n3 0 0 0 1\n4 1 1 0 0",
        syntaxLabel: WORK,
        questionIds: ["mcmat-f4", "mcmat-a4"],
        searchTerms: ["directed", "adjacency", "not symmetric", "A_ij"],
      },
    ],
    revision: [
      { label: "Reflections", text: "R_y × R_x = [−1, 0 ; 0, −1], a 180 degree rotation. (3, −5) → (−3, 5).", conceptId: "mc-reflect" },
      { label: "Shear", text: "(x, y) → (x + 2y, y). The square becomes a parallelogram. det = 1.", conceptId: "mc-shear" },
      { label: "Undirected", text: "Symmetric matrix. Every degree is the row sum 2.", conceptId: "mc-undirected" },
      { label: "Directed", text: "Not symmetric: A[1][2] = 1 but A[2][1] = 0.", conceptId: "mc-directed" },
    ],
    quickCheck: [
      {
        id: "mcmat-q1",
        prompt: "Where does the 180 degree rotation send (3, −5)?",
        options: ["(3, 5)", "(−3, −5)", "(−3, 5)", "(5, −3)"],
        answer: 2,
        explanation: "A 180 degree turn about (0, 0) changes the sign of both coordinates: (3, −5) → (−3, 5).",
        context: "The point (3, −5) is turned 180 degrees (half a turn) about the origin (0, 0).",
      },
      {
        id: "mcmat-q2",
        prompt: "Where does the shear send (1, 1)?",
        options: ["(1, 1)", "(2, 1)", "(3, 1)", "(1, 3)"],
        answer: 2,
        explanation: "(x, y) → (x + 2y, y), so (1, 1) → (1 + 2 × 1, 1) = (3, 1).",
        context: "The shear sends each point (x, y) to (x + 2y, y): the bottom edge stays fixed and higher points slide right.",
      },
      {
        id: "mcmat-q3",
        prompt: "Why is the directed adjacency matrix not symmetric?",
        options: ["Every row sums to 2", "A[1][2] = 1 but A[2][1] = 0", "The diagonal is all zeros", "Vertex 2 has a self-loop"],
        answer: 1,
        explanation: "Edge 1→2 exists and edge 2→1 does not, so A[1][2] = 1 but A[2][1] = 0: A[i][j] need not equal A[j][i].",
        context: "A directed graph on vertices 1, 2, 3, 4 has the edges 1→2, 1→3, 3→4, 4→1 and 4→2. In its adjacency matrix A, A[i][j] = 1 if there is an edge from i to j, else 0.",
      },
    ],
  },
];

checkTopics(mcmatTopics, mcmatQuestions);
