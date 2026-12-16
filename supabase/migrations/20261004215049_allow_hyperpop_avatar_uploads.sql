CREATE POLICY "Hyper-Pop avatars can be uploaded"
ON storage.objects
FOR INSERT
TO anon
WITH CHECK (
  bucket_id = 'hyperpop-avatars'
);
