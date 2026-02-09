import {getJson} from './services'

export async function getHeatmap(endpoint) {
  return await getJson(endpoint)
}