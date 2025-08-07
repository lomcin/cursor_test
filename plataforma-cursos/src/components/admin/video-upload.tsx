'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload, 
  File, 
  X, 
  CheckCircle, 
  AlertCircle,
  Play,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

interface VideoUploadProps {
  onUploadComplete?: (videoUrl: string, duration?: number) => void;
  onUploadStart?: () => void;
  maxSizeGB?: number;
  acceptedFormats?: string[];
  className?: string;
}

export function VideoUpload({ 
  onUploadComplete, 
  onUploadStart,
  maxSizeGB = 2,
  acceptedFormats = ['mp4', 'mov', 'avi', 'webm'],
  className = ''
}: VideoUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const maxSizeBytes = maxSizeGB * 1024 * 1024 * 1024; // Convert GB to bytes

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxSizeBytes) {
      return `O arquivo deve ter no máximo ${maxSizeGB}GB`;
    }

    // Check file format
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !acceptedFormats.includes(fileExtension)) {
      return `Formato não suportado. Use: ${acceptedFormats.join(', ')}`;
    }

    // Check if it's actually a video file
    if (!file.type.startsWith('video/')) {
      return 'O arquivo deve ser um vídeo';
    }

    return null;
  };

  const handleFileSelect = (selectedFile: File) => {
    setError('');
    
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  };

  const simulateUpload = async (): Promise<string> => {
    // Simulate upload progress
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        setUploadProgress(Math.min(progress, 100));
        
        if (progress >= 100) {
          clearInterval(interval);
          // Return a mock video URL
          const mockUrl = `https://storage.example.com/videos/${Date.now()}-${file?.name}`;
          resolve(mockUrl);
        }
      }, 200);
    });
  };

  const getVideoDuration = (file: File): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      video.onloadedmetadata = () => {
        resolve(video.duration);
      };
      
      video.onerror = () => {
        resolve(0); // Default duration if cannot be determined
      };
      
      video.src = URL.createObjectURL(file);
    });
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setError('');
      setUploadProgress(0);
      onUploadStart?.();

      // Get video duration
      const duration = await getVideoDuration(file);

      // Simulate upload (in a real app, this would be actual upload logic)
      const videoUrl = await simulateUpload();
      
      setUploadedUrl(videoUrl);
      toast.success('Vídeo enviado com sucesso!');
      
      onUploadComplete?.(videoUrl, duration);
    } catch (error) {
      console.error('Upload error:', error);
      setError('Erro ao enviar o vídeo. Tente novamente.');
      toast.error('Erro no upload');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError('');
    setUploadedUrl('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Upload className="w-5 h-5 mr-2" />
          Upload de Vídeo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!file && !uploadedUrl && (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragOver 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">
              Arraste um vídeo aqui ou clique para selecionar
            </h3>
            <p className="text-gray-600 mb-4">
              Formatos aceitos: {acceptedFormats.join(', ').toUpperCase()}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Tamanho máximo: {maxSizeGB}GB
            </p>
            
            <Button onClick={() => fileInputRef.current?.click()}>
              Selecionar Arquivo
            </Button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptedFormats.map(format => `.${format}`).join(',')}
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {file && !uploadedUrl && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                <File className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-gray-600">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              
              {!uploading && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={removeFile}
                  className="text-red-600 hover:bg-red-50"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Enviando...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            )}

            <div className="flex space-x-2">
              <Button 
                onClick={handleUpload} 
                disabled={uploading}
                className="flex-1"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Enviar Vídeo
                  </>
                )}
              </Button>
              
              {!uploading && (
                <Button variant="outline" onClick={removeFile}>
                  Cancelar
                </Button>
              )}
            </div>
          </div>
        )}

        {uploadedUrl && (
          <div className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Vídeo enviado com sucesso!
              </AlertDescription>
            </Alert>

            <div className="p-4 border rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">Vídeo Enviado</h4>
                <Button variant="outline" size="sm" onClick={removeFile}>
                  <X className="w-4 h-4 mr-1" />
                  Remover
                </Button>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-gray-600">{file?.name}</p>
                <p className="text-sm text-gray-600">{file && formatFileSize(file.size)}</p>
                
                <div className="mt-3">
                  <Label htmlFor="video-url" className="text-sm">URL do Vídeo:</Label>
                  <Input
                    id="video-url"
                    value={uploadedUrl}
                    readOnly
                    className="mt-1 bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Video Preview */}
        {file && !uploading && (
          <div className="mt-4">
            <Label className="text-sm font-medium">Preview:</Label>
            <div className="mt-2 bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                className="w-full h-64 object-contain"
                controls
                preload="metadata"
                src={file ? URL.createObjectURL(file) : undefined}
              />
            </div>
          </div>
        )}

        {/* Upload Guidelines */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Dicas para Upload:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use resolução mínima de 720p para melhor qualidade</li>
            <li>• Prefira o formato MP4 para maior compatibilidade</li>
            <li>• Mantenha o áudio claro e sem ruídos</li>
            <li>• Evite vídeos muito longos (máximo recomendado: 60 minutos)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
