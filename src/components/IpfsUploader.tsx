import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, UploadCloud, CheckCircle, AlertTriangle } from 'lucide-react';
import { getTatumSdk } from '@/lib/tatum';
import { showError } from '@/utils/toast';
import { Buffer } from 'buffer';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export const IpfsUploader = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [ipfsHash, setIpfsHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        showError('File size cannot exceed 50MB.');
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      showError('Please select a file first.');
      return;
    }

    setStatus('uploading');
    setErrorMessage(null);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const arrayBuffer = event.target.result as ArrayBuffer;
          const fileBuffer = Buffer.from(arrayBuffer);

          const tatum = await getTatumSdk('polygon');
          const result = await tatum.ipfs.uploadFile({ file: fileBuffer });

          if (result.data?.ipfsHash) {
            setIpfsHash(result.data.ipfsHash);
            setStatus('success');
          } else {
            throw new Error('IPFS hash not found in response.');
          }
        }
      };
      reader.onerror = () => {
        throw new Error('Failed to read the file.');
      };
      reader.readAsArrayBuffer(selectedFile);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      console.error('IPFS Upload Error:', error);
      setErrorMessage(message);
      setStatus('error');
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'uploading':
        return (
          <div className="flex flex-col items-center justify-center text-center p-6">
            <Loader2 className="h-8 w-8 animate-spin mb-4" />
            <p className="font-semibold">Uploading to IPFS...</p>
            <p className="text-sm text-gray-300">Please wait, this may take a moment.</p>
          </div>
        );
      case 'success':
        return (
          <div className="p-4 space-y-3 text-left">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <h4 className="font-semibold">Upload Successful!</h4>
            </div>
            <p className="text-sm">Your file is now stored on IPFS.</p>
            <div className="p-3 bg-black/30 rounded-lg text-xs break-all space-y-1">
              <p className="font-semibold">IPFS Hash (CID):</p>
              <p className="font-mono">{ipfsHash}</p>
            </div>
            <a
              href={`https://ipfs.io/ipfs/${ipfsHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-400 hover:underline"
            >
              View on IPFS Gateway
            </a>
          </div>
        );
      case 'error':
        return (
          <div className="p-4 space-y-3 text-left text-red-400">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <h4 className="font-semibold">Upload Failed</h4>
            </div>
            <p className="text-sm">{errorMessage}</p>
            <Button variant="outline" size="sm" onClick={() => setStatus('idle')}>
              Try Again
            </Button>
          </div>
        );
      case 'idle':
      default:
        return (
          <div className="p-4 space-y-4">
            <p>Select a file to upload to IPFS (max 50MB).</p>
            <div className="flex gap-2">
              <Input type="file" onChange={handleFileChange} className="flex-1 bg-transparent border-white/30" />
              <Button onClick={handleUpload} disabled={!selectedFile}>
                <UploadCloud className="h-4 w-4 mr-2" />
                Upload
              </Button>
            </div>
            {selectedFile && <p className="text-sm text-gray-300">Selected: {selectedFile.name}</p>}
          </div>
        );
    }
  };

  return <div className="w-[500px]">{renderContent()}</div>;
};