'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import AtlasVisualization from './components/AtlasVisualization'
import styles from './page.module.css'

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <span className={styles.gradient}>ChatGPT</span> Atlas
        </h1>
        <p className={styles.subtitle}>Explore the landscape of AI knowledge domains</p>
      </div>

      <div className={styles.controls}>
        <input
          type="text"
          placeholder="Search knowledge domains..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.visualizationContainer}>
        <AtlasVisualization
          onNodeSelect={setSelectedNode}
          searchQuery={searchQuery}
        />
      </div>

      {selectedNode && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.infoPanel}
        >
          <button
            className={styles.closeButton}
            onClick={() => setSelectedNode(null)}
          >
            ×
          </button>
          <h2>{selectedNode.name}</h2>
          <p className={styles.category}>{selectedNode.category}</p>
          <p className={styles.description}>{selectedNode.description}</p>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Connections</span>
              <span className={styles.statValue}>{selectedNode.connections}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>Depth</span>
              <span className={styles.statValue}>{selectedNode.depth}</span>
            </div>
          </div>
        </motion.div>
      )}

      <footer className={styles.footer}>
        <p>Interactive visualization of AI knowledge domains • Built with Next.js & D3.js</p>
      </footer>
    </main>
  )
}
