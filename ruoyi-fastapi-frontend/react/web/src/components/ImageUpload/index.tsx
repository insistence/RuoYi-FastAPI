import FileUpload from '@/components/FileUpload'
export default function ImageUpload(props: React.ComponentProps<typeof FileUpload>) {
  return (
    <FileUpload
      fileType={['png', 'jpg', 'jpeg']}
      {...props}
      image
    />
  )
}
