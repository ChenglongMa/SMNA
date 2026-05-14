// Community detection algorithms for Social Network Analysis
// Depends on graph-utils.js being loaded globally

// Find all triangles in an undirected graph
function findTriangles(graph) {
  var triangles = [];
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var adjMatrix = buildAdjacencyMatrix(graph);
  var matrix = adjMatrix.matrix;
  var indexMap = adjMatrix.indexMap;

  // Check all triples (i < j < k)
  for (var i = 0; i < nodeIds.length; i++) {
    for (var j = i + 1; j < nodeIds.length; j++) {
      for (var k = j + 1; k < nodeIds.length; k++) {
        var idI = nodeIds[i];
        var idJ = nodeIds[j];
        var idK = nodeIds[k];

        var iIdx = indexMap[idI];
        var jIdx = indexMap[idJ];
        var kIdx = indexMap[idK];

        // Check if all three edges exist
        if (matrix[iIdx][jIdx] > 0 && matrix[jIdx][kIdx] > 0 && matrix[kIdx][iIdx] > 0) {
          triangles.push([idI, idJ, idK]);
        }
      }
    }
  }

  return triangles;
}

// Find all k-cliques using brute force enumeration
function findCliques(graph, k) {
  var cliques = [];
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var adjMatrix = buildAdjacencyMatrix(graph);
  var matrix = adjMatrix.matrix;
  var indexMap = adjMatrix.indexMap;

  // Generate all k-subsets
  function generateSubsets(arr, k, start, current, result) {
    if (current.length === k) {
      result.push(current.slice());
      return;
    }

    for (var i = start; i < arr.length; i++) {
      current.push(arr[i]);
      generateSubsets(arr, k, i + 1, current, result);
      current.pop();
    }
  }

  var subsets = [];
  generateSubsets(nodeIds, k, 0, [], subsets);

  // Check each subset if it forms a complete graph
  for (var i = 0; i < subsets.length; i++) {
    var subset = subsets[i];
    var isClique = true;

    for (var j = 0; j < subset.length && isClique; j++) {
      for (var l = j + 1; l < subset.length && isClique; l++) {
        var idx1 = indexMap[subset[j]];
        var idx2 = indexMap[subset[l]];

        if (matrix[idx1][idx2] === 0) {
          isClique = false;
        }
      }
    }

    if (isClique) {
      cliques.push(subset);
    }
  }

  return cliques;
}

// Clique percolation method for community detection
function cliquePercolation(graph, k) {
  var cliques = findCliques(graph, k);

  if (cliques.length === 0) {
    return {communities: [], cliques: []};
  }

  // Build clique adjacency: two cliques are adjacent if they share k-1 nodes
  function sharesKMinus1Nodes(clique1, clique2, k) {
    var sharedCount = 0;
    for (var i = 0; i < clique1.length; i++) {
      for (var j = 0; j < clique2.length; j++) {
        if (clique1[i] === clique2[j]) {
          sharedCount++;
        }
      }
    }
    return sharedCount === k - 1;
  }

  // Find connected components in clique graph using BFS
  var visited = [];
  for (var i = 0; i < cliques.length; i++) {
    visited[i] = false;
  }

  var cliqueComponents = [];

  for (var i = 0; i < cliques.length; i++) {
    if (!visited[i]) {
      var component = [];
      var queue = [i];
      visited[i] = true;

      while (queue.length > 0) {
        var current = queue.shift();
        component.push(current);

        for (var j = 0; j < cliques.length; j++) {
          if (!visited[j] && sharesKMinus1Nodes(cliques[current], cliques[j], k)) {
            visited[j] = true;
            queue.push(j);
          }
        }
      }

      cliqueComponents.push(component);
    }
  }

  // Convert clique components to node communities
  var communities = [];
  for (var i = 0; i < cliqueComponents.length; i++) {
    var nodeSet = {};
    var cliqueIndices = cliqueComponents[i];

    for (var j = 0; j < cliqueIndices.length; j++) {
      var clique = cliques[cliqueIndices[j]];
      for (var l = 0; l < clique.length; l++) {
        nodeSet[clique[l]] = true;
      }
    }

    var communityNodes = [];
    for (var nodeId in nodeSet) {
      communityNodes.push(nodeId);
    }
    communities.push(communityNodes);
  }

  return {communities: communities, cliques: cliques};
}

// Calculate modularity of a partition
function modularity(graph, partition) {
  var m = graph.edges.length;
  if (m === 0) {
    return 0;
  }

  var adjMatrix = buildAdjacencyMatrix(graph);
  var matrix = adjMatrix.matrix;
  var nodeIds = adjMatrix.nodeIds;
  var indexMap = adjMatrix.indexMap;

  var degrees = {};
  for (var i = 0; i < nodeIds.length; i++) {
    degrees[nodeIds[i]] = getNodeDegree(graph, nodeIds[i]);
  }

  var Q = 0;

  // Sum over all ordered pairs (i, j)
  for (var i = 0; i < nodeIds.length; i++) {
    for (var j = 0; j < nodeIds.length; j++) {
      var nodeI = nodeIds[i];
      var nodeJ = nodeIds[j];

      var Aij = matrix[i][j];
      var ki = degrees[nodeI];
      var kj = degrees[nodeJ];

      var expected = (ki * kj) / (2 * m);

      if (partition[nodeI] === partition[nodeJ]) {
        Q += Aij - expected;
      }
    }
  }

  Q = Q / (2 * m);
  return Q;
}

// Generate modularity contribution table
function modularityContributionTable(graph, partition) {
  var m = graph.edges.length;
  if (m === 0) {
    return [];
  }

  var adjMatrix = buildAdjacencyMatrix(graph);
  var matrix = adjMatrix.matrix;
  var nodeIds = adjMatrix.nodeIds;
  var indexMap = adjMatrix.indexMap;

  var degrees = {};
  for (var i = 0; i < nodeIds.length; i++) {
    degrees[nodeIds[i]] = getNodeDegree(graph, nodeIds[i]);
  }

  var table = [];

  // For each unique pair (i < j)
  for (var i = 0; i < nodeIds.length; i++) {
    for (var j = i + 1; j < nodeIds.length; j++) {
      var nodeI = nodeIds[i];
      var nodeJ = nodeIds[j];

      var Aij = matrix[i][j];
      var ki = degrees[nodeI];
      var kj = degrees[nodeJ];

      var expected = (ki * kj) / (2 * m);
      var sameCommunity = partition[nodeI] === partition[nodeJ];

      // Factor of 2 because both (i,j) and (j,i) contribute equally
      var contribution = sameCommunity ? (2 * (Aij - expected)) / (2 * m) : 0;

      table.push({
        i: nodeI,
        j: nodeJ,
        Aij: Aij,
        ki: ki,
        kj: kj,
        expected: expected,
        sameCommunity: sameCommunity,
        contribution: contribution
      });
    }
  }

  return table;
}

// Preview delta Q for moving a node to a different community
function previewNodeMoveDeltaQ(graph, partition, nodeId, targetCommunity) {
  var oldQ = modularity(graph, partition);

  var newPartition = {};
  for (var key in partition) {
    newPartition[key] = partition[key];
  }
  newPartition[nodeId] = targetCommunity;

  var newQ = modularity(graph, newPartition);
  var deltaQ = newQ - oldQ;

  return {deltaQ: deltaQ, newQ: newQ};
}

// Simplified Louvain algorithm with step-by-step results
function simplifiedLouvainSteps(graph) {
  var nodeIds = graph.nodes.map(function(n) { return n.id; });
  var adjList = buildAdjacencyList(graph);

  // Step 0: each node in its own community
  var partition = {};
  for (var i = 0; i < nodeIds.length; i++) {
    partition[nodeIds[i]] = i;
  }

  var steps = [];
  var Q = modularity(graph, partition);

  steps.push({
    step: 0,
    partition: JSON.parse(JSON.stringify(partition)),
    Q: Q,
    movedNode: null,
    fromCommunity: null,
    toCommunity: null,
    deltaQ: null
  });

  var stepNum = 1;
  var improved = true;

  while (improved) {
    improved = false;
    var bestMove = null;

    // For each node, try moving to each neighbor's community
    for (var i = 0; i < nodeIds.length; i++) {
      var nodeId = nodeIds[i];
      var currentCommunity = partition[nodeId];
      var neighbors = adjList[nodeId] || [];

      // Get unique neighboring communities
      var neighborCommunities = {};
      for (var j = 0; j < neighbors.length; j++) {
        var neighborCommunity = partition[neighbors[j]];
        if (neighborCommunity !== currentCommunity) {
          neighborCommunities[neighborCommunity] = true;
        }
      }

      // Try each neighboring community
      for (var targetCommunity in neighborCommunities) {
        targetCommunity = parseInt(targetCommunity);
        var result = previewNodeMoveDeltaQ(graph, partition, nodeId, targetCommunity);

        if (result.deltaQ > 0) {
          if (bestMove === null || result.deltaQ > bestMove.deltaQ) {
            bestMove = {
              nodeId: nodeId,
              fromCommunity: currentCommunity,
              toCommunity: targetCommunity,
              deltaQ: result.deltaQ,
              newQ: result.newQ
            };
          }
        }
      }
    }

    // Apply the best move if found
    if (bestMove !== null) {
      partition[bestMove.nodeId] = bestMove.toCommunity;
      Q = bestMove.newQ;

      steps.push({
        step: stepNum,
        partition: JSON.parse(JSON.stringify(partition)),
        Q: Q,
        movedNode: bestMove.nodeId,
        fromCommunity: bestMove.fromCommunity,
        toCommunity: bestMove.toCommunity,
        deltaQ: bestMove.deltaQ
      });

      stepNum++;
      improved = true;
    }
  }

  return steps;
}
