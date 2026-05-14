# SNA Interactive Guide

A static educational website that teaches Social Network Analysis concepts through interactive visualisation and step-by-step computation.

## Overview

This project provides an interactive learning environment for understanding social network analysis. Students can explore graph fundamentals, centrality measures, community detection algorithms, and modularity calculation through hands-on visualisation and real-time computation — all running entirely in the browser with no server required.

## How to Open Locally

**Option 1: Direct file access**
- Simply double-click `index.html` in your file browser
- The site will open in your default web browser

**Option 2: Local web server (recommended)**
- Navigate to the project directory in your terminal
- Run: `python -m http.server` (Python 3) or `python -m SimpleHTTPServer` (Python 2)
- Open your browser to `http://localhost:8000`

**Requirements:**
- No build tools required
- No npm or package manager needed
- No CDN dependencies
- Works fully offline

## How to Deploy to GitHub Pages

1. **Create a GitHub repository:**
   - Go to [github.com](https://github.com) and create a new repository
   - Give it a name (e.g., `sna-interactive-guide`)

2. **Push your files:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SNA Interactive Guide"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```

3. **Enable GitHub Pages:**
   - Go to your repository on GitHub
   - Click **Settings** → **Pages** (in the left sidebar)
   - Under "Build and deployment", select **"Deploy from a branch"**
   - Choose **"main"** branch and **"/ (root)"** folder
   - Click **Save**

4. **Access your site:**
   - Your site will be available at: `https://<username>.github.io/<repo-name>/`
   - It may take a few minutes for the first deployment

## Pages

### Core Learning Modules

- **`index.html`** — Landing page with learning paths and course overview
- **`graph-basics.html`** — Graph fundamentals: nodes, edges, adjacency representations, paths, and connected components
- **`centrality-lab.html`** — Centrality measures: degree, eigenvector, Katz, PageRank, betweenness, and closeness centrality
- **`community-lab.html`** — Community detection: cliques, clique percolation method, and overlapping communities
- **`modularity-lab.html`** — Modularity calculation, edge contribution analysis, and simplified Louvain algorithm
- **`practice.html`** — Interactive quiz with 12+ questions covering all concepts

### Supporting Assets

- **`assets/styles.css`** — Complete styling for all pages
- **`assets/graph-utils.js`** — Graph algorithms and data structures
- **`assets/visualisation.js`** — Interactive graph rendering engine
- **`assets/centrality.js`** — Centrality calculation algorithms
- **`assets/community.js`** — Community detection algorithms

## Teaching Concepts Covered

### Graph Theory Fundamentals
- Nodes, edges, and graph representations
- Directed vs undirected graphs
- Weighted graphs
- Adjacency matrices and adjacency lists
- Node degree (in-degree, out-degree)
- Paths and shortest paths (BFS)
- Connected components

### Centrality Measures
- **Degree Centrality** — Most connected nodes
- **Eigenvector Centrality** — Influence based on neighbour importance
- **Katz Centrality** — Damped influence propagation
- **PageRank** — Google's web page ranking algorithm
- **Betweenness Centrality** — Nodes that bridge communities
- **Closeness Centrality** — Nodes closest to all others

### Community Detection
- Cliques and maximal cliques
- k-cliques (paths within k steps)
- Clique percolation method (CPM)
- Overlapping vs non-overlapping communities
- Community membership matrices

### Modularity
- Modularity definition and formula
- Expected edges under random null model
- Edge contribution to modularity
- Greedy modularity optimisation
- Simplified Louvain algorithm (single-node moves only)

## Known Limitations

### Scale
- **Designed for small graphs** (≤15 nodes) — algorithms are not optimised for large-scale networks
- Visualisation performance degrades with many nodes/edges
- All computation runs synchronously in the browser

### Algorithm Implementations
- **Teaching implementations** — simplified for clarity, not production-ready
- **Simplified Louvain** — greedy single-node moves only; does not include the graph aggregation phase
- Centrality algorithms use basic matrix operations without sparse matrix optimisation
- No convergence tolerance tuning for iterative methods

### Mathematical Notation
- **No MathJax** — formulas use HTML subscripts and superscripts (`<sub>`, `<sup>`)
- Complex mathematical notation is approximated or explained in prose

### Browser Compatibility
- Modern browsers required (Chrome, Firefox, Safari, Edge)
- No Internet Explorer support
- Requires JavaScript enabled

## Technical Details

### Architecture
- **Pure HTML/CSS/JavaScript** — no frameworks or libraries
- No build step or compilation required
- No external CDN dependencies
- All code runs client-side

### Code Organisation
- Modular JavaScript files for different algorithm families
- Separation of concerns: data structures, algorithms, visualisation
- Event-driven architecture for interactivity
- ES6+ features (arrow functions, destructuring, template literals)

### Performance
- Synchronous algorithm execution (intentional for teaching clarity)
- Force-directed layout simulation for graph visualisation
- Canvas-free SVG rendering for clarity and inspectability

## License

See `LICENSE` file for details.

## Contributing

This is an educational project. If you find bugs or have suggestions for improving the teaching content, please open an issue or submit a pull request.

## Acknowledgements

Built as an interactive teaching tool for social network analysis courses. Designed to complement theoretical lectures with hands-on exploration and computation.
