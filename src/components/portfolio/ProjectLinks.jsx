import p from '@src/constants/profile';

export default function ProjectLinks({ item }) {
  return (
    <div className="buttons">
      {p.leadership
        .filter((row) => row.url === item.url)
        .map((row) => (
          <a key={row.linkedin} className="ui-button outline" href={row.linkedin}>
            LinkedIn ↗
          </a>
        ))}
      {item.repo && (
        <a className="ui-button outline" href={item.repo}>
          GitHub ↗
        </a>
      )}
      <a className="ui-button" href={item.url}>
        {item.repo ? 'Visit demo' : 'Visit Campus Ninja'} ↗
      </a>
    </div>
  );
}
