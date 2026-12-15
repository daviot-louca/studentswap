import { useRef, useState } from "react";
import { ArrowUp, ImagePlus, Loader2, X } from "lucide-react";

function MessageInput({
  onSend,
  isSending,
}) {
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef(null);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      return;
    }

    // La photo est réduite avant l'envoi : seule une image énorme est ignorée
    if (file.size > 30 * 1024 * 1024) {
      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const value = message.trim();

    if ((!value && !selectedImage) || isSending) {
      return;
    }

    await onSend({
      contenu: value,
      photo: selectedImage,
    });

    setMessage("");
    removeImage();
  };

  const canSend = Boolean(message.trim() || selectedImage) && !isSending;

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-10 shrink-0 border-t-2 border-text/10 bg-white px-3 pt-3 safe-area-bottom sm:px-5"
    >
      {imagePreview && (
        <div className="relative mb-3 ml-1 w-fit">
          <img
            src={imagePreview}
            alt="Aperçu de la photo"
            className="h-20 w-20 rounded-2xl border-2 border-text object-cover"
          />

          <button
            type="button"
            onClick={removeImage}
            disabled={isSending}
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-text text-white shadow disabled:opacity-50"
            aria-label="Supprimer la photo"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 rounded-[1.75rem] border-2 border-text/15 bg-background p-1.5 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImageChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-white hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Ajouter une photo"
          title="Ajouter une photo"
        >
          <ImagePlus size={21} />
        </button>

        <textarea
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
          rows={1}
          placeholder="Écrire un message..."
          disabled={isSending}
          enterKeyHint="send"
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2.5 text-[16px] leading-5 text-text outline-none placeholder:text-muted disabled:opacity-60 md:text-sm"
        />

        <button
          type="submit"
          disabled={!canSend}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-text bg-primary text-white shadow-[2px_2px_0_rgba(14,11,31,0.85)] transition hover:-translate-y-px active:translate-y-px active:shadow-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-text/10 disabled:text-muted disabled:shadow-none"
          aria-label="Envoyer"
        >
          {isSending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowUp size={19} strokeWidth={2.5} />
          )}
        </button>
      </div>
    </form>
  );
}

export default MessageInput;
