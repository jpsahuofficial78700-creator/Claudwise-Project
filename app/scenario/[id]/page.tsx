import Estimator from "../../../components/Estimator";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Estimator key={id} id={id} />;
}
