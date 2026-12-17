import {Navigate,useParams} from 'react-router-dom';
import {usePackages} from '@/lib/usePackages';
export default function LegacyPackage(){const {slug}=useParams();const {data=[],isPending,isError}=usePackages();if(!slug)return <Navigate to="/authors" replace/>;if(isPending)return <p role="status">Loading package…</p>;if(isError)return <p role="alert">Packages could not be loaded. Please contact us.</p>;const p=data.find(p=>p.slug===slug);return <Navigate to={p?`/${p.audiences[0]}?package=${encodeURIComponent(p.slug)}`:'/authors'} replace/>;}
