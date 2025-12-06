"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Upload } from "lucide-react";
import { CastMemberData } from "@/types";
import { useState, useEffect } from "react";
import Image from "next/image";

type Props = {
  index: number;
  data: CastMemberData;
  onChange: (
    index: number,
    field: keyof CastMemberData,
    value: File | null
  ) => void;
  onRemove: (index: number) => void;
  showRemoveButton: boolean;
};

export const CastMember = ({
  index,
  data,
  onChange,
  onRemove,
  showRemoveButton,
}: Props) => {
  const [previewBefore, setPreviewBefore] = useState<string | null>(null);
  const [previewAfter, setPreviewAfter] = useState<string | null>(null);

  // Initialize previews from data if files exist
  useEffect(() => {
    if (data.image_before) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewBefore(reader.result as string);
      };
      reader.readAsDataURL(data.image_before);
    }
  }, [data.image_before]);

  useEffect(() => {
    if (data.image_after) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewAfter(reader.result as string);
      };
      reader.readAsDataURL(data.image_after);
    }
  }, [data.image_after]);

  const handleFileChange = (
    field: keyof CastMemberData,
    file: File | null,
    setPreview: (url: string | null) => void
  ) => {
    onChange(index, field, file);
    
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-white">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Пара зображень {index + 1}</h3>
        {showRemoveButton && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onRemove(index)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor={`image-before-${index}`}>Зображення &quot;До&quot;</Label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                id={`image-before-${index}`}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(
                  "image_before",
                  e.target.files?.[0] || null,
                  setPreviewBefore
                )}
                className="text-base"
              />
              <Upload className="h-4 w-4 text-gray-500" />
            </div>
            {previewBefore && (
              <div className="relative w-full h-48 border rounded overflow-hidden">
                <Image
                  src={previewBefore}
                  alt="Preview Before"
                  fill
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`image-after-${index}`}>Зображення &quot;Після&quot;</Label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                id={`image-after-${index}`}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(
                  "image_after",
                  e.target.files?.[0] || null,
                  setPreviewAfter
                )}
                className="text-base"
              />
              <Upload className="h-4 w-4 text-gray-500" />
            </div>
            {previewAfter && (
              <div className="relative w-full h-48 border rounded overflow-hidden">
                <Image
                  src={previewAfter}
                  alt="Preview After"
                  fill
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
