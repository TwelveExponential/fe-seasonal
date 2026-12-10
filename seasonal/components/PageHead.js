import Head from "next/head";

export default function PageHead({ title, description }) {
  return (
    <Head>
      <title>{title ? `Seasonal - ${title}` : "Seasonal"}</title>
      <meta name="description" content={description} />
    </Head>
  );
}
