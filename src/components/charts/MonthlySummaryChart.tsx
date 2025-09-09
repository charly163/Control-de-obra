"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type Point = { name: string; obras: number; tareas: number };

export default function MonthlySummaryChart({ data }: { data: Point[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="obras" fill="#8884d8" name="Obras" />
        <Bar dataKey="tareas" fill="#82ca9d" name="Tareas" />
      </BarChart>
    </ResponsiveContainer>
  );
}
