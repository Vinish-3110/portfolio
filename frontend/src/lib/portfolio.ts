import {
  ExperienceItem, Profile, Project, SkillItem,
  fetchExperiences, fetchProfile, fetchProjects, fetchSkills,
} from '@/lib/api';

export type PortfolioData = {
  profile: Profile;
  projects: Project[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
};

export const loadPortfolio = async (init?: RequestInit): Promise<PortfolioData> => {
  const [profile, projects, skills, experiences] = await Promise.all([
    fetchProfile(init), fetchProjects(init), fetchSkills(init), fetchExperiences(init),
  ]);
  return { profile, projects, skills, experiences };
};
