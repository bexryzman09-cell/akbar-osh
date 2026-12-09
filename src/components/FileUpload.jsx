
import { useDropzone } from "react-dropzone";
import { UploadCloud } from "lucide-react";

function FileUpload({ onFiles }) {
  const { getRootProps, getInputProps, isDragActive } =
    useDropzone({
      onDrop: onFiles,
      multiple: true
    });

  return (
    <div
      {...getRootProps()}
      className="border-2 border-dashed border-gray-600
      rounded-2xl p-10 text-center cursor-pointer
      hover:border-red-500 transition"
    >
      <input {...getInputProps()} />

      <UploadCloud size={40} className="mx-auto mb-4" />

      <p className="text-white">
        {isDragActive
          ? "Отпусти файлы здесь"
          : "Перетащи файлы или нажми для загрузки"}
      </p>
    </div>
  );
}

export default FileUpload;
