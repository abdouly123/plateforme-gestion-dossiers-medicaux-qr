import { readFileSync, writeFileSync } from 'fs';

const fixes = [
  {
    file: 'src/pages/Login.jsx',
    replacements: [
      // Label Email sans htmlFor
      {
        from: '<label className="block text-sm font-medium text-gray-700 mb-2">\n                Email\n              </label>',
        to:   '<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email</label>'
      },
      // Label Password sans htmlFor
      {
        from: '<label className="block text-sm font-medium text-gray-700 mb-2">\n                Mot de passe\n              </label>',
        to:   '<label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Mot de passe</label>'
      },
      // Input email sans id
      {
        from: 'type="email"\n                  name="email"',
        to:   'id="email"\n                  type="email"\n                  name="email"'
      },
      // Input password sans id
      {
        from: 'type={showPassword ? "text" : "password"} // ✅ CHANGER type\n                  name="password"',
        to:   'id="password"\n                  type={showPassword ? "text" : "password"}\n                  name="password"'
      }
    ]
  }
];

fixes.forEach(({ file, replacements }) => {
  let content = readFileSync(file, 'utf8');
  replacements.forEach(({ from, to }) => {
    content = content.replace(from, to);
  });
  writeFileSync(file, content);
  console.log(`✅ Fixed: ${file}`);
});
