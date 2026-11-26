import { Link } from "react-router-dom";

export default function AuthForm({
  title,
  notice,
  fields,
  values,
  onChange,
  onSubmit,
  pending,
  pendingLabel,
  error,
  alternate,
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-gradient-to-b from-indigo-50 via-slate-50 to-slate-100 px-4 py-8 sm:py-12">
      <section
        aria-labelledby="auth-title"
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-10"
      >
        <header>
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-lg text-sm font-semibold text-slate-900">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-indigo-700 text-base text-white">
              I
            </span>
            InternFlow
          </Link>
          <h1 id="auth-title" className="mt-6 text-3xl font-bold tracking-tight text-slate-950">
            {title}
          </h1>
        </header>
        {notice && (
          <p role="status" className="mt-4 rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
            {notice}
          </p>
        )}

        <form onSubmit={onSubmit} aria-busy={pending} className="mt-7 space-y-5">
          {fields.map(({ name, label, type, autoComplete }) => (
            <div key={name}>
              <label htmlFor={name} className="mb-2 block text-sm font-medium text-slate-800">
                {label}
              </label>
              <input
                id={name}
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={onChange}
                required
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-base text-slate-950 outline-none transition-colors focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          ))}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="min-h-12 w-full rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors enabled:hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? pendingLabel : title}
          </button>
        </form>

        <p className="mt-7 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
          {alternate.prompt}{" "}
          <Link to={alternate.to} className="rounded-sm font-semibold text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
            {alternate.label}
          </Link>
        </p>
      </section>
    </main>
  );
}
