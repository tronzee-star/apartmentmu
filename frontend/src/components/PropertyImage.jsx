const PROPERTY_IMAGES = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=960&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=960&q=80',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=960&q=80',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=960&q=80'
]

const PropertyImage = ({ property, imageIndex = 0, alt, className }) => {
  const fallbackImage = PROPERTY_IMAGES[Math.abs(Number(property.id) || 0) % PROPERTY_IMAGES.length]
  const propertyImage = property.images?.[imageIndex]
  const imageSource = typeof propertyImage === 'string' && propertyImage.trim()
    ? propertyImage
    : fallbackImage

  return (
    <img
      src={imageSource}
      alt={alt || property.title}
      className={className}
      onError={(event) => {
        if (event.currentTarget.src !== fallbackImage) {
          event.currentTarget.src = fallbackImage
        }
      }}
    />
  )
}

export default PropertyImage
