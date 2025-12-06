"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CastMember } from "../components/CastMember";
import { CastMemberData } from "@/types";
import { Plus } from "lucide-react";

interface FormData {
  cast: CastMemberData[];
}

const ThenAndNowPage = () => {
  const [formData, setFormData] = useState<FormData>({
    cast: [{
      image_before: null,
      image_after: null,
    }]
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleCastChange = (index: number, field: keyof CastMemberData, value: File | null) => {
    setFormData(prev => ({
      ...prev,
      cast: prev.cast.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      )
    }));
  };

  const addCastMember = () => {
    setFormData(prev => ({
      ...prev,
      cast: [...prev.cast, {
        image_before: null,
        image_after: null,
      }]
    }));
  };

  const removeCastMember = (index: number) => {
    setFormData(prev => ({
      ...prev,
      cast: prev.cast.filter((_, i) => i !== index)
    }));
  };

  const validateForm = (): string[] => {
    const errors: string[] = [];

    formData.cast.forEach((member, index) => {
      if (!member.image_before) {
        errors.push(`Зображення "До" для пари ${index + 1} є обов'язковим`);
      }

      if (!member.image_after) {
        errors.push(`Зображення "Після" для пари ${index + 1} є обов'язковим`);
      }
    });

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateForm();
    
    if (validationErrors.length > 0) {
      alert("Помилки валідації:\n" + validationErrors.join("\n"));
      return;
    }

    setIsLoading(true);

    // Prepare FormData for sending files to the backend
    const formDataToSend = new FormData();

    formData.cast.forEach((member, index) => {
      if (member.image_before) {
        formDataToSend.append(`image_before_${index}`, member.image_before);
      }
      if (member.image_after) {
        formDataToSend.append(`image_after_${index}`, member.image_after);
      }
    });

    // Add count of pairs
    formDataToSend.append('pairs_count', formData.cast.length.toString());

    console.log("Відправка даних на бекенд...");

    // Send data to the backend
    try {
      const response = await fetch('http://localhost:3001/api/video-generation/then-and-now', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Відео згенеровано успішно:", result);

      // Open all video URLs in new tabs
      if (result.allVideoUrls && Array.isArray(result.allVideoUrls)) {
        result.allVideoUrls.forEach((url: string, index: number) => {
          setTimeout(() => {
            window.open(url, '_blank');
          }, index * 500); // Delay between opening tabs to prevent browser blocking
        });
        alert(`Успішно згенеровано ${result.allVideoUrls.length} відео! Відео відкриваються в нових вкладках.`);
      } else {
        alert("Відео згенеровано, але посилання не отримано.");
      }
    } catch (error) {
      console.error("Помилка відправки даних:", error);
      alert(`Не вдалося згенерувати відео: ${error instanceof Error ? error.message : 'Спробуйте ще раз.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <section className="py-10">
        <div className="custom-container mx-auto">
          <h1 className="text-3xl font-bold mb-8">Генерація Time Passage відео</h1>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Cast blocks */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Пари зображень</h2>
              <p className="text-sm text-gray-600">
                Завантажте пари зображень для створення переходів у часі
              </p>

              {formData.cast.map((member, index) => (
                <CastMember
                  key={index}
                  index={index}
                  data={member}
                  onChange={handleCastChange}
                  onRemove={removeCastMember}
                  showRemoveButton={formData.cast.length > 1}
                />
              ))}

              {/* Add button */}
              <Button
                type="button"
                onClick={addCastMember}
                variant="outline"
                className="w-full border-dashed border-2 h-12 hover:bg-gray-50"
                disabled={isLoading}
              >
                <Plus className="h-4 w-4 mr-2" />
                Додати пару зображень
              </Button>
            </div>

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full h-12 text-lg"
              disabled={isLoading}
            >
              {isLoading ? "Генерація відео..." : "Згенерувати відео"}
            </Button>
          </form>
        </div>
      </section>
    </>
  );
};

export default ThenAndNowPage;
