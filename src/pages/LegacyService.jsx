import {Navigate,useParams} from 'react-router-dom';
import {services} from '@/lib/servicesData';
export default function LegacyService(){
 const {slug}=useParams();
 if(!slug||!services.some(s=>s.slug===slug))return <Navigate to="/" replace/>;
 return <Navigate to={`/authors?service=${encodeURIComponent(slug)}`} replace/>;
}
