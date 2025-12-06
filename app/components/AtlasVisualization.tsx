'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import styles from './AtlasVisualization.module.css'

interface Node {
  id: string
  name: string
  category: string
  description: string
  connections: number
  depth: number
  x?: number
  y?: number
  fx?: number | null
  fy?: number | null
}

interface Link {
  source: string | Node
  target: string | Node
}

interface Props {
  onNodeSelect: (node: Node | null) => void
  searchQuery: string
}

const generateAtlasData = (): { nodes: Node[], links: Link[] } => {
  const categories = [
    'Natural Language',
    'Computer Science',
    'Mathematics',
    'Science',
    'Arts & Culture',
    'History',
    'Philosophy',
    'Technology'
  ]

  const domains = [
    { name: 'Language Models', category: 'Natural Language', description: 'Deep learning models for understanding and generating human language' },
    { name: 'Machine Learning', category: 'Computer Science', description: 'Algorithms that learn patterns from data' },
    { name: 'Neural Networks', category: 'Computer Science', description: 'Computing systems inspired by biological neural networks' },
    { name: 'Calculus', category: 'Mathematics', description: 'Mathematical study of continuous change' },
    { name: 'Linear Algebra', category: 'Mathematics', description: 'Study of vectors, vector spaces, and linear transformations' },
    { name: 'Physics', category: 'Science', description: 'Study of matter, energy, and their interactions' },
    { name: 'Chemistry', category: 'Science', description: 'Study of substances and their properties' },
    { name: 'Biology', category: 'Science', description: 'Study of living organisms' },
    { name: 'Literature', category: 'Arts & Culture', description: 'Written works of artistic value' },
    { name: 'Music Theory', category: 'Arts & Culture', description: 'Study of musical structure and composition' },
    { name: 'Visual Arts', category: 'Arts & Culture', description: 'Creative disciplines producing visual works' },
    { name: 'Ancient History', category: 'History', description: 'Study of human civilization before medieval period' },
    { name: 'Modern History', category: 'History', description: 'Study of recent historical events' },
    { name: 'Ethics', category: 'Philosophy', description: 'Study of moral principles and values' },
    { name: 'Logic', category: 'Philosophy', description: 'Study of reasoning and argumentation' },
    { name: 'Web Development', category: 'Technology', description: 'Building applications for the internet' },
    { name: 'Data Science', category: 'Technology', description: 'Extracting insights from structured and unstructured data' },
    { name: 'Cryptography', category: 'Computer Science', description: 'Secure communication techniques' },
    { name: 'Algorithms', category: 'Computer Science', description: 'Step-by-step problem-solving procedures' },
    { name: 'Statistics', category: 'Mathematics', description: 'Collection, analysis, and interpretation of data' },
    { name: 'Quantum Mechanics', category: 'Physics', description: 'Physical properties at atomic scale' },
    { name: 'Cognitive Science', category: 'Science', description: 'Interdisciplinary study of mind and intelligence' },
    { name: 'Linguistics', category: 'Natural Language', description: 'Scientific study of language structure' },
    { name: 'Psychology', category: 'Science', description: 'Study of mind and behavior' },
    { name: 'Economics', category: 'Social Science', description: 'Production, distribution, and consumption of goods' }
  ]

  const nodes: Node[] = domains.map((domain, i) => ({
    id: `node-${i}`,
    name: domain.name,
    category: domain.category,
    description: domain.description,
    connections: Math.floor(Math.random() * 8) + 2,
    depth: Math.floor(Math.random() * 5) + 1
  }))

  const links: Link[] = []
  nodes.forEach((node, i) => {
    const numLinks = Math.min(node.connections, nodes.length - 1)
    const targets = new Set<number>()

    while (targets.size < numLinks) {
      const target = Math.floor(Math.random() * nodes.length)
      if (target !== i) targets.add(target)
    }

    targets.forEach(target => {
      links.push({
        source: node.id,
        target: nodes[target].id
      })
    })
  })

  return { nodes, links }
}

export default function AtlasVisualization({ onNodeSelect, searchQuery }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const simulationRef = useRef<d3.Simulation<Node, Link> | null>(null)

  useEffect(() => {
    if (!svgRef.current) return

    const { nodes, links } = generateAtlasData()
    const svg = d3.select(svgRef.current)
    const width = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    svg.selectAll('*').remove()

    const g = svg.append('g')

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform)
      })

    svg.call(zoom)

    // Color scale
    const color = d3.scaleOrdinal(d3.schemeCategory10)

    // Create force simulation
    const simulation = d3.forceSimulation<Node>(nodes)
      .force('link', d3.forceLink<Node, Link>(links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40))

    simulationRef.current = simulation

    // Create links
    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', 'rgba(255, 255, 255, 0.3)')
      .attr('stroke-width', 1.5)

    // Create nodes
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .call(d3.drag<SVGGElement, Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any)

    node.append('circle')
      .attr('r', d => 10 + d.connections * 2)
      .attr('fill', d => color(d.category))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d: Node) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 15 + d.connections * 2)
      })
      .on('mouseout', function(event, d: Node) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 10 + d.connections * 2)
      })
      .on('click', (event, d) => {
        onNodeSelect(d)
      })

    node.append('text')
      .text(d => d.name)
      .attr('x', 0)
      .attr('y', d => -(15 + d.connections * 2))
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#fff')
      .style('pointer-events', 'none')
      .style('text-shadow', '1px 1px 2px rgba(0,0,0,0.5)')

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as Node).x!)
        .attr('y1', d => (d.source as Node).y!)
        .attr('x2', d => (d.target as Node).x!)
        .attr('y2', d => (d.target as Node).y!)

      node.attr('transform', d => `translate(${d.x},${d.y})`)
    })

    function dragstarted(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0.3).restart()
      d.fx = d.x
      d.fy = d.y
    }

    function dragged(event: any, d: Node) {
      d.fx = event.x
      d.fy = event.y
    }

    function dragended(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0)
      d.fx = null
      d.fy = null
    }

    return () => {
      simulation.stop()
    }
  }, [onNodeSelect])

  useEffect(() => {
    if (!svgRef.current || !simulationRef.current) return

    const svg = d3.select(svgRef.current)
    const circles = svg.selectAll('circle')

    if (searchQuery) {
      circles.style('opacity', function(d: any) {
        return d.name.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0.2
      })
    } else {
      circles.style('opacity', 1)
    }
  }, [searchQuery])

  return (
    <svg
      ref={svgRef}
      className={styles.svg}
      width="100%"
      height="100%"
    />
  )
}
