<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function respond(array $data): void {
    echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function youtube(string $resource, array $params, string $key): array {
    $ch = curl_init('https://www.googleapis.com/youtube/v3/'.$resource.'?'.http_build_query($params));
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => ['X-Goog-Api-Key: '.$key],
        CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 6
    ]);
    $raw = curl_exec($ch);
    if (!$raw || curl_getinfo($ch,CURLINFO_HTTP_CODE)!==200) throw new RuntimeException();
    return json_decode($raw,true,512,JSON_THROW_ON_ERROR)['items'] ?? [];
}
try {
    $dir = dirname(__DIR__).'/private/';
    $key = getenv('YOUTUBE_API_KEY') ?: '';
    if (!$key && is_file($dir.'config.php')) {
        $config = require $dir.'config.php';
        $key = $config['youtube_api_key'] ?? '';
    }
    if (!$key || !function_exists('curl_init')) respond(['status'=>'link']);
    $file = fopen($dir.'skyluxe-youtube-cache.json','c+');
    if (!$file || !flock($file,LOCK_EX)) respond(['status'=>'link']);
    $cache = json_decode(stream_get_contents($file),true) ?: [];
    if (($cache['until'] ?? 0)>time()) respond($cache['result']);
    $result = ['status'=>'link'];
    try {
        $channels = youtube('channels',['part'=>'contentDetails','forHandle'=>'@SkyLuxeFlightSimulator'],$key);
        $uploads = $channels[0]['contentDetails']['relatedPlaylists']['uploads'] ?? '';
        if (!$uploads) throw new RuntimeException();
        $items = youtube('playlistItems',['part'=>'contentDetails','playlistId'=>$uploads,'maxResults'=>50],$key);
        $ids = array_column(array_column($items,'contentDetails'),'videoId');
        $videos = $ids ? youtube('videos',['part'=>'snippet,liveStreamingDetails,status','id'=>implode(',',$ids)],$key) : [];
        $out = ['status'=>'ok','live'=>null,'next'=>[],'past'=>[]];
        foreach ($videos as $v) {
            $s=$v['snippet']; $d=$v['liveStreamingDetails'] ?? [];
            if (!$d || $v['status']['privacyStatus']!=='public' || $s['channelId']!==$channels[0]['id']) continue;
            $item=['id'=>$v['id'],'title'=>$s['title'],'embed'=>!empty($v['status']['embeddable']),
                   'chat'=>isset($d['activeLiveChatId']),'date'=>$d['scheduledStartTime'] ?? ''];
            if (isset($d['actualEndTime'])) $out['past'][]=$item;
            elseif ($s['liveBroadcastContent']==='live') $out['live']=$item;
            elseif ($s['liveBroadcastContent']==='upcoming') $out['next'][]=$item;
        }
        usort($out['next'],fn($a,$b)=>strcmp($a['date'],$b['date']));
        $out['past']=array_slice($out['past'],0,4);
        $out['next']=array_slice($out['next'],0,3);
        $result=$out;
    } catch (Throwable $e) { /* Keep channel links available during API outages. */ }
    rewind($file);
    ftruncate($file,0);
    fwrite($file,json_encode(['until'=>time()+60,'result'=>$result]));
    fclose($file);
    respond($result);
} catch (Throwable $e) { respond(['status'=>'link']); }
