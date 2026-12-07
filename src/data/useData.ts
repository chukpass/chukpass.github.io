import { useEffect, useState } from 'react';

export function useData<T>(name: string) {
  const [state, setState] = useState<{ data?: T; error?: boolean }>({});
  useEffect(() => {
    let active = true;
    fetch(`./data/${name}.json`).then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(data => {
      if (active) setState({ data });
    }).catch(() => {
      if (active) setState({ error: true });
    });
    return () => { active = false; };
  }, [name]);
  return state;
}
