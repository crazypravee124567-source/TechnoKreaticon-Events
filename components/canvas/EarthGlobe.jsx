import { useEffect, useMemo, useRef, useState } from 'react'
import Globe from 'react-globe.gl'
import { feature } from 'topojson-client'
import * as THREE from 'three'
import countriesAtlas from 'world-atlas/countries-110m.json'

const COIMBATORE_MARKER = [
  {
    lat: 11.0746,
    lng: 76.9988,
    name: 'PPG Institute of Technology, Coimbatore',
  },
]

export default function EarthGlobe({ reduced = false, onSelectCountry }) {
  const containerRef = useRef(null)
  const globeRef = useRef(null)
  const [size, setSize] = useState({ width: 420, height: 360 })
  const [hoveredCountry, setHoveredCountry] = useState(null)
  const [selectedCountry, setSelectedCountry] = useState(null)

  const countries = useMemo(
    () => feature(countriesAtlas, countriesAtlas.objects.countries).features,
    []
  )

  const globeMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: new THREE.Color('#13406e'),
        emissive: new THREE.Color('#091e36'),
        emissiveIntensity: 0.35,
        specular: new THREE.Color('#4a90c4'),
        shininess: 18,
      }),
    []
  )

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.round(rect.width), height: Math.round(rect.height) })
      }
    }
    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const globe = globeRef.current
    if (!globe) return
    const controls = globe.controls()
    if (!controls) return
    controls.autoRotate = !reduced
    controls.autoRotateSpeed = 0.65
    controls.enableZoom = true
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 165
    controls.maxDistance = 420
  }, [reduced, size])

  useEffect(() => {
    const globe = globeRef.current
    if (!globe) return
    globe.pointOfView({ lat: 18, lng: 78, altitude: 2.15 }, 0)
  }, [])

  const activeName = selectedCountry?.properties?.name || hoveredCountry?.properties?.name

  return (
    <div ref={containerRef} className="earth-globe-stage">
      <Globe
        ref={globeRef}
        width={size.width}
        height={size.height}
        backgroundColor="rgba(0,0,0,0)"
        globeMaterial={globeMaterial}
        showAtmosphere
        atmosphereColor="#5ea8e6"
        atmosphereAltitude={0.16}
        showGraticules
        polygonsData={countries}
        polygonAltitude={(d) =>
          d === hoveredCountry || d === selectedCountry ? 0.035 : 0.012
        }
        polygonCapColor={(d) => {
          if (d === selectedCountry) return '#ff3344'
          if (d === hoveredCountry) return '#e04856'
          return '#3b7d64'
        }}
        polygonSideColor={() => 'rgba(15, 45, 38, 0.55)'}
        polygonStrokeColor={() => '#c7e0f4'}
        polygonLabel={({ properties: p }) =>
          `<div class="earth-tooltip"><strong>${p?.name || 'Unknown'}</strong></div>`
        }
        onPolygonHover={(polygon) => {
          setHoveredCountry(polygon || null)
        }}
        onPolygonClick={(polygon) => {
          const next = polygon === selectedCountry ? null : polygon
          setSelectedCountry(next)
          onSelectCountry?.(next?.properties?.name || null)
        }}
        pointsData={COIMBATORE_MARKER}
        pointLat="lat"
        pointLng="lng"
        pointColor={() => '#ff3344'}
        pointAltitude={0.05}
        pointRadius={0.55}
        pointLabel="name"
        ringsData={COIMBATORE_MARKER}
        ringLat="lat"
        ringLng="lng"
        ringColor={() => (t) => `rgba(255, 51, 68, ${1 - t})`}
        ringMaxRadius={3.2}
        ringPropagationSpeed={1.6}
        ringRepeatPeriod={1400}
      />
      {activeName && (
        <div className="earth-country-badge" aria-live="polite">
          {activeName}
        </div>
      )}
    </div>
  )
}
