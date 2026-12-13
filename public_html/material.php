<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; sandbox");
header('Cache-Control: private, max-age=3600');
http_response_code(404);
$id=$_GET['id']??'';
if(!is_string($id)||!preg_match('/^[a-f0-9]{32}$/D',$id))exit;
try{
 $cfg=require dirname(__DIR__).'/private/config.php';
 if(empty($cfg['enabled']))exit;
 $db=new PDO($cfg['dsn'],$cfg['user'],$cfg['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);
 $st=$db->prepare('SELECT mime,bytes FROM academy_files WHERE file_id=?');
 $st->execute([$id]);$row=$st->fetch(PDO::FETCH_ASSOC);
 if(!$row||!in_array($row['mime'],['image/png','image/jpeg','application/pdf'],true))exit;
 $refs=$db->query('SELECT published FROM academy_lessons WHERE published IS NOT NULL');
 $visible=false;
 while($doc=$refs->fetchColumn()){
  $l=json_decode($doc,true);
  if(in_array('material.php?id='.$id,[$l['image']??null,$l['pdf']??null],true)){$visible=true;break;}
 }
 if(!$visible)exit;
 http_response_code(200);
 header('Content-Type: '.$row['mime']);
 if($row['mime']==='application/pdf')header('Content-Disposition: attachment; filename="SkyLuxe-'.$id.'.pdf"');
 echo $row['bytes'];
}catch(Throwable $e){http_response_code(503);}
