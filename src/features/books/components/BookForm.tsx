import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { HttpError } from "@/shared/api/http";
import { Button } from "@/shared/ui/button";
import { Field, inputClassName } from "@/shared/ui/Field";
import { useCreateBook } from "../api/mutations";
import { BookInputSchema, GENRES, GENRE_LABELS, type Book, type BookInput } from "../api/schemas";

type BookFormProps = {
  onCreated: (book: Book) => void;
};

export function BookForm({ onCreated }: BookFormProps) {
  const createBook = useCreateBook();
  const genreId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(BookInputSchema), // le MÊME schéma que pour le type et l'API
    defaultValues: { genre: "roman" },
  });

  async function onSubmit(input: BookInput) {
    try {
      // await : isSubmitting reste vrai pendant tout l'appel (le bouton reste désactivé).
      const book = await createBook.mutateAsync(input);
      onCreated(book);
    } catch (error) {
      // Les erreurs du serveur sont affichées sur le champ concerné.
      if (error instanceof HttpError && error.code === "isbn_taken") {
        setError("isbn", { message: "Cet ISBN est déjà au catalogue" });
      } else {
        setError("root", { message: "L'enregistrement a échoué, réessayez." });
      }
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-3">
      <Field label="Titre" error={errors.title?.message} {...register("title")} />
      <Field label="Auteur" error={errors.author?.message} {...register("author")} />
      <Field label="ISBN" inputMode="numeric" error={errors.isbn?.message} {...register("isbn")} />
      <Field
        label="Année"
        type="number"
        error={errors.year?.message}
        {...register("year", { valueAsNumber: true })}
      />

      <div className="grid gap-1">
        <label htmlFor={genreId} className="text-sm font-medium">
          Genre
        </label>
        <select
          id={genreId}
          className={inputClassName}
          aria-invalid={errors.genre ? true : undefined}
          {...register("genre")}
        >
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
        {errors.genre && <p className="text-destructive text-sm">{errors.genre.message}</p>}
      </div>

      {errors.root && (
        <p role="alert" className="text-destructive text-sm">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement…" : "Ajouter le livre"}
      </Button>
    </form>
  );
}
