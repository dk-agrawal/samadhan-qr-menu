import { useEffect, useState } from 'react'
import { getMenu, getRestaurant } from '../services/api'

export default function useRestaurantMenu(slug) {
  const [data, setData] = useState({ restaurant: null, categories: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([getRestaurant(slug), getMenu(slug)])
      .then(([restaurant, menu]) => active && setData({ restaurant, categories: menu.categories || [] }))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [slug])

  return { ...data, loading, error }
}
