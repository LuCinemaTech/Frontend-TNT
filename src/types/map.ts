import { MapType } from '@/components/maps'

export interface Map {
  id: string
  name: string
  type: MapType
  image_url?: string
  created_at: string
  updated_at: string
  owner_id: string
}
