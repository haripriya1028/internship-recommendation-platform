import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Profile() {
  const studentName = localStorage.getItem("name");
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState(null);
  
    
  const [formData, setFormData] = useState({
    branch: "",
    year: "",
    cgpa: "",
    skills: "",
    interests: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
  try {
    const userId = localStorage.getItem("userId");
    const response = await API.get(`/profile/${userId}`);
    setProfile(response.data);
  } catch (error) {
    if (error.response?.status === 404) {
      setProfile("NOT_FOUND");
    } else if (error.response?.status === 401) {
      localStorage.clear();
      navigate("/login");
    } else {
      console.error("Failed to load profile:", error);
      setLoadError(
        error.response?.data?.message ||
          "Something went wrong loading your profile. Please try again."
      );
    }
  }
};

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const userId = localStorage.getItem("userId");

      await API.post("/profile", {
        user: userId,
        branch: formData.branch,
        year: Number(formData.year),
        cgpa: Number(formData.cgpa),
        skills: formData.skills
          .split(",")
          .map((item) => item.trim()),
        interests: formData.interests
          .split(",")
          .map((item) => item.trim()),
      });

      alert("Profile Created!");
      fetchProfile();
    } catch (error) {
      console.log(error);
      alert("Failed to create profile");
    }
  };
  
    if (loadError) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#f8fafc_100%)]">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="rounded-3xl border border-red-200 bg-white p-10 text-center shadow-sm">
            <p className="text-sm font-medium text-red-600">{loadError}</p>
            <button
              onClick={() => {
                setLoadError(null);
                fetchProfile();
              }}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#f8fafc_100%)]">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="animate-pulse rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="mt-6 space-y-3">
              <div className="h-3 w-full rounded bg-slate-200" />
              <div className="h-3 w-5/6 rounded bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (profile === "NOT_FOUND") {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8fbff_0%,_#eef4ff_45%,_#f8fafc_100%)]">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wide text-blue-700">
                Complete your profile
              </span>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900">Tell us about yourself</h1>
              <p className="mt-2 text-sm text-slate-500">This helps us personalize your internship matches.</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Branch</label>
                <input
                  type="text"
                  name="branch"
                  placeholder="Computer Science"
                  value={formData.branch}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Year</label>
                <input
                  type="number"
                  name="year"
                  placeholder="3"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  name="cgpa"
                  placeholder="8.7"
                  value={formData.cgpa}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Skills</label>
                <input
                  type="text"
                  name="skills"
                  placeholder="Python, React, MongoDB"
                  value={formData.skills}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Interests</label>
                <input
                  type="text"
                  name="interests"
                  placeholder="Machine Learning, Web Development"
                  value={formData.interests}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Save profile
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const academicDetails = [
    ["Branch", profile.branch],
    ["Year", profile.year],
    ["CGPA", profile.cgpa],
  ];
  const groups = [
    { title: "Skills", items: profile.skills },
    { title: "Interests", items: profile.interests },
  ];

  return (
    <main className="min-h-[85vh] bg-gradient-to-b from-indigo-50 to-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-5 border-b border-indigo-100 pb-7">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-indigo-700">Student profile</p>
            <h1 className="mt-2 break-words text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {studentName || "Your profile"}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/edit-profile" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              Edit profile
            </Link>
            <Link to="/recommendations" className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800">
              View recommendations <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>

        <section aria-labelledby="academic-details" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 id="academic-details" className="font-semibold text-slate-950">Academic details</h2>
          <dl className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-3">
            {academicDetails.map(([label, value]) => (
              <div key={label} className="min-w-0 border-t border-slate-100 pt-4">
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="mt-1 break-words text-lg font-semibold text-slate-950">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {groups.map(({ title, items }) => {
            const values = (items || []).filter(Boolean);

            return (
              <section key={title} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h2 className="font-semibold text-slate-950">{title}</h2>
                {values.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {values.map((value, index) => (
                      <li key={`${value}-${index}`} className="max-w-full break-words rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800">
                        {value}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">No {title.toLowerCase()} added yet.</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default Profile;
