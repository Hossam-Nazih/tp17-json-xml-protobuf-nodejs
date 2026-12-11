const fs = require('fs');
const protobuf = require('protobufjs');
const { create } = require('xmlbuilder2');

const employees = [
  { id: 1, name: 'Ali', salary: 9000 },
  { id: 2, name: 'Kamal', salary: 22000 },
  { id: 3, name: 'Amal', salary: 23000 },
];
const bench = (label, fn, n = 10000) => {
  const t = process.hrtime.bigint();
  for (let i = 0; i < n; i++) fn();
  const ms = Number(process.hrtime.bigint() - t) / 1e6;
  console.log(`${label.padEnd(18)} ${ms.toFixed(1)} ms pour ${n} iterations`);
};

(async () => {
  const root = await protobuf.load('employee.proto');
  const Employees = root.lookupType('Employees');

  // JSON
  const jsonData = JSON.stringify({ employee: employees });
  // XML
  const xmlData = create({ version: '1.0' }, { employees: { employee: employees } }).end();
  // Protobuf
  const err = Employees.verify({ employee: employees });
  if (err) throw Error(err);
  const buffer = Employees.encode(Employees.create({ employee: employees })).finish();

  fs.writeFileSync('employees.json', jsonData);
  fs.writeFileSync('employees.xml', xmlData);
  fs.writeFileSync('employees.proto.bin', buffer);

  console.log('=== Taille des fichiers ===');
  for (const f of ['employees.json', 'employees.xml', 'employees.proto.bin'])
    console.log(`${f.padEnd(22)} ${fs.statSync(f).size} octets`);

  console.log('\n=== Temps d\'encodage ===');
  bench('JSON encode', () => JSON.stringify({ employee: employees }));
  bench('XML encode', () => create({ employees: { employee: employees } }).end());
  bench('Protobuf encode', () => Employees.encode(Employees.create({ employee: employees })).finish());

  console.log('\n=== Temps de decodage ===');
  bench('JSON decode', () => JSON.parse(jsonData));
  bench('XML decode', () => create(xmlData).end({ format: 'object' }));
  bench('Protobuf decode', () => Employees.decode(buffer));
})();
