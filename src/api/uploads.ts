import { http } from './http'

/** Envia uma imagem (POST /uploads/images, só organizador) e devolve o URL público. */
export async function uploadImage(arquivo: Blob, nome = 'capa.jpg') {
  const form = new FormData()
  form.append('imagem', arquivo, nome)
  const { data } = await http.post<{ url: string }>('/uploads/images', form)
  return data.url
}
