import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonImg,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import './Tab3.css';

const BASE = 'http://assignment-16.local/wp-json/wp/v2';

interface Project {
  id: number;
  title: { rendered: string };
  acf: {
    project_name: string;
    description: string;
    cover_image: number;
    completion_date: string;
  };
  imageUrl?: string;
}

interface TeamMember {
  id: number;
  title: { rendered: string };
  acf: {
    member_name: string;
    role: string;
    photo: number;
    bio: string;
  };
  imageUrl?: string;
}

const resolveImage = async (id: number): Promise<string> => {
  if (!id) return '';
  const res = await fetch(`${BASE}/media/${id}`);
  const data = await res.json();
  return data.source_url || '';
};

const Tab3: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, teamRes] = await Promise.all([
          fetch(`${BASE}/project`),
          fetch(`${BASE}/team`),
        ]);
        const projData: Project[] = await projRes.json();
        const teamData: TeamMember[] = await teamRes.json();

        const projWithImages = await Promise.all(
          projData.map(async (p) => ({
            ...p,
            imageUrl: await resolveImage(p.acf?.cover_image),
          }))
        );
        const teamWithImages = await Promise.all(
          teamData.map(async (t) => ({
            ...t,
            imageUrl: await resolveImage(t.acf?.photo),
          }))
        );

        setProjects(projWithImages);
        setTeam(teamWithImages);
      } catch (e) {
        console.error('CMS fetch failed', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Content</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense">
          <IonToolbar>
            <IonTitle size="large">Content</IonTitle>
          </IonToolbar>
        </IonHeader>

        {loading && <p style={{ padding: 16 }}>Loading…</p>}

        <h2 style={{ padding: '0 16px' }}>Projects</h2>
        {projects.map((p) => (
          <IonCard key={p.id}>
            {p.imageUrl && <IonImg src={p.imageUrl} />}
            <IonCardHeader>
              <IonCardTitle>{p.acf.project_name}</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p>{p.acf.description}</p>
              <p><strong>Completed:</strong> {p.acf.completion_date}</p>
            </IonCardContent>
          </IonCard>
        ))}

        <h2 style={{ padding: '0 16px' }}>Team</h2>
        {team.map((t) => (
          <IonCard key={t.id}>
            {t.imageUrl && <IonImg src={t.imageUrl} />}
            <IonCardHeader>
              <IonCardTitle>{t.acf.member_name}</IonCardTitle>
            </IonCardHeader>
            <IonCardContent>
              <p><strong>{t.acf.role}</strong></p>
              <p>{t.acf.bio}</p>
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default Tab3;