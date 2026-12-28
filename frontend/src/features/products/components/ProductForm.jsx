import { useState } from 'react'
import Alert from '../../../components/Alert'
import Button from '../../../components/Button'
import FormField from '../../../components/FormField'
import { dollarsToCents } from '../../../lib/format'

export default function ProductForm({ onSubmit, isLoading, error }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', imageUrl: '' })
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    onSubmit({
      name: form.name,
      description: form.description,
      priceCents: dollarsToCents(form.price),
      imageUrl: form.imageUrl,
    })
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-6 max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Add product</h1>
      <Alert message={error} />
      <FormField label="Name" value={form.name} onChange={set('name')} required />
      <FormField label="Description" as="textarea" rows={3} value={form.description} onChange={set('description')} />
      <FormField label="Price (USD)" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
      <FormField label="Image URL (optional)" type="url" value={form.imageUrl} onChange={set('imageUrl')} />
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Saving…' : 'Add product'}
      </Button>
    </form>
  )
}
